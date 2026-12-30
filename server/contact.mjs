import { createServer } from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";

const port = Number(process.env.CONTACT_PORT ?? 4000);
const maxBodyBytes = 12_000;
const rateWindowMs = 10 * 60 * 1000;
const maxRequestsPerWindow = 3;
const receiveTemplateId = Number(process.env.BREVO_RECEIVE_TEMPLATE_ID ?? 1);
const autoReplyTemplateId = Number(process.env.BREVO_AUTO_REPLY_TEMPLATE_ID ?? 2);
const requireHttps = process.env.CONTACT_REQUIRE_HTTPS === "true";
const csrfCookieName = requireHttps ? "__Host-contact-csrf" : "contact-csrf";
const rateLimits = new Map();
const allowedOrigins = new Set(
  (process.env.CONTACT_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);
const serviceIds = new Set([
  "auslaenderrecht",
  "verkehrsrecht",
  "arbeitsrecht",
  "familienrecht",
  "mietrecht",
  "strafrecht",
]);
const languages = new Set(["de", "en", "tr", "ar"]);

function send(response, status, body) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(body));
}

function isEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function getCookie(request, name) {
  const cookies = request.headers.cookie ?? "";
  for (const part of cookies.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      return part.slice(separator + 1).trim();
    }
  }
  return "";
}

function validCsrfToken(request) {
  const cookieToken = getCookie(request, csrfCookieName);
  const headerToken = request.headers["x-csrf-token"];
  if (
    !/^[a-f0-9]{64}$/.test(cookieToken) ||
    typeof headerToken !== "string" ||
    !/^[a-f0-9]{64}$/.test(headerToken)
  ) {
    return false;
  }
  return timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken));
}

function allowedOrigin(origin, request) {
  if (!origin) return false;
  if (allowedOrigins.has(origin)) return true;
  try {
    const originUrl = new URL(origin);
    const forwardedHost = request.headers["x-forwarded-host"];
    const requestHost = forwardedHost ?? request.headers.host;
    return originUrl.host === requestHost;
  } catch {
    return false;
  }
}

async function readJson(request) {
  const declaredLength = Number(request.headers["content-length"] ?? 0);
  if (declaredLength > maxBodyBytes) throw new Error("body-too-large");

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) throw new Error("body-too-large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function takeRateLimit(ip) {
  const now = Date.now();
  const recent = (rateLimits.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < rateWindowMs,
  );
  if (recent.length >= maxRequestsPerWindow) {
    rateLimits.set(ip, recent);
    return false;
  }
  recent.push(now);
  rateLimits.set(ip, recent);
  if (rateLimits.size > 10_000) {
    for (const [key, timestamps] of rateLimits) {
      if (timestamps.every((timestamp) => now - timestamp >= rateWindowMs)) {
        rateLimits.delete(key);
      }
    }
  }
  return true;
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url ?? "/", "http://localhost");
  const origin = request.headers.origin;
  const isCsrfRequest = requestUrl.pathname === "/api/contact/csrf";
  const isContactRequest =
    requestUrl.pathname === "/api/contact" || isCsrfRequest;
  const originAllowed =
    allowedOrigin(origin, request) || (isCsrfRequest && !origin);

  if (
    requireHttps &&
    isContactRequest &&
    request.headers["x-forwarded-proto"] !== "https"
  ) {
    return send(response, 426, { error: "HTTPS required" });
  }

  if (originAllowed && origin) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Vary", "Origin");
  }

  if (request.method === "OPTIONS" && isContactRequest) {
    if (!originAllowed) return send(response, 403, { error: "Forbidden" });
    response.writeHead(204, {
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "Content-Type, X-CSRF-Token",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Max-Age": "600",
      Vary: "Origin",
    });
    return response.end();
  }

  if (request.method === "GET" && isCsrfRequest) {
    if (!originAllowed) return send(response, 403, { error: "Forbidden" });
    const csrfToken = randomBytes(32).toString("hex");
    const secure = requireHttps ? "; Secure" : "";
    response.setHeader(
      "Set-Cookie",
      `${csrfCookieName}=${csrfToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=1800${secure}`,
    );
    return send(response, 200, { csrfToken });
  }

  if (request.method === "GET" && requestUrl.pathname === "/health") {
    return send(response, 200, { ok: true });
  }
  if (request.method !== "POST" || !isContactRequest) {
    return send(response, 404, { error: "Not found" });
  }
  if (isCsrfRequest) return send(response, 405, { error: "Method not allowed" });
  if (!originAllowed) return send(response, 403, { error: "Forbidden" });
  if (!validCsrfToken(request)) {
    return send(response, 403, { error: "Invalid CSRF token" });
  }

  let values;
  try {
    values = await readJson(request);
  } catch (error) {
    return send(response, error.message === "body-too-large" ? 413 : 400, {
      error: "Invalid request",
    });
  }

  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return send(response, 400, { error: "Invalid request" });
  }
  if (clean(values.website, 200)) {
    return send(response, 202, { ok: true });
  }

  const firstName = clean(values.firstName, 100);
  const lastName = clean(values.lastName, 100);
  const email = clean(values.email, 254);
  const phone = clean(values.phone, 40);
  const area = clean(values.area, 100);
  const subject = clean(values.subject, 160).replace(/[\r\n]+/g, " ");
  const message = clean(values.message, 4000);
  const language = clean(values.language, 2);
  const hasValidFieldLengths =
    typeof values.firstName === "string" && values.firstName.length <= 100 &&
    typeof values.lastName === "string" && values.lastName.length <= 100 &&
    typeof values.email === "string" && values.email.length <= 254 &&
    typeof values.phone === "string" && values.phone.length <= 40 &&
    typeof values.area === "string" && values.area.length <= 100 &&
    typeof values.subject === "string" && values.subject.length <= 160 &&
    typeof values.message === "string" && values.message.length <= 4000 &&
    typeof values.language === "string";
  if (
    !hasValidFieldLengths ||
    !firstName ||
    !lastName ||
    !isEmail(email) ||
    !serviceIds.has(area) ||
    subject.length < 2 ||
    message.length < 10 ||
    !languages.has(language) ||
    values.privacy !== "yes"
  ) {
    return send(response, 400, { error: "Invalid request" });
  }

  const forwardedFor = request.headers["x-forwarded-for"];
  const ip = typeof forwardedFor === "string"
    ? forwardedFor.split(",").at(-1).trim()
    : request.socket.remoteAddress ?? "unknown";
  if (!takeRateLimit(ip)) {
    return send(response, 429, { error: "Too many requests" });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  if (!apiKey || !senderEmail) {
    console.error("Contact delivery is missing required Brevo configuration.");
    return send(response, 503, { error: "Contact delivery unavailable" });
  }

  const senderName = process.env.BREVO_SENDER_NAME ?? "Kanzlei Keles";
  const templateParams = {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`,
    email,
    phone,
    area,
    language,
    subject,
    message,
  };

  async function sendTemplate({ templateId, to, replyTo }) {
    const brevoResponse = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { email: senderEmail, name: senderName },
        to: [to],
        ...(replyTo ? { replyTo } : {}),
        templateId,
        params: templateParams,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    return { accepted: brevoResponse.ok, status: brevoResponse.status };
  }

  try {
    const deliveries = [
      {
        name: "receive",
        request: {
          templateId: receiveTemplateId,
          to: { email: "kanzleikeles@gmail.com", name: "Kanzlei Keles" },
          replyTo: { email, name: `${firstName} ${lastName}` },
        },
      },
      {
        name: "auto-reply",
        request: {
          templateId: autoReplyTemplateId,
          to: { email, name: `${firstName} ${lastName}` },
          replyTo: { email: senderEmail, name: senderName },
        },
      },
    ];
    const results = await Promise.allSettled(
      deliveries.map(({ request }) => sendTemplate(request)),
    );
    if (
      results.some(
        (result) => result.status === "rejected" || !result.value.accepted,
      )
    ) {
      console.error(
        "Brevo template delivery failed.",
        results.map((result, index) =>
          result.status === "fulfilled"
            ? {
                template: deliveries[index].name,
                status: result.value.status,
              }
            : { template: deliveries[index].name, error: result.reason?.name },
        ),
      );
      return send(response, 502, { error: "Contact delivery failed" });
    }
    return send(response, 200, { ok: true });
  } catch (error) {
    console.error(
      "Brevo contact delivery failed.",
      error instanceof Error ? error.name : "UnknownError",
    );
    return send(response, 502, { error: "Contact delivery failed" });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Contact API listening on 127.0.0.1:${port}`);
});
