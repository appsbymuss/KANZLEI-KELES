import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("out");
const screenshotRoot = path.resolve("screenshots/services-slider");
const widths = [320, 375, 768, 1024, 1280, 1536, 1920];
const locales = ["de", "ar"];
const localesData = {};
const serviceIds = [
  "auslaenderrecht",
  "verkehrsrecht",
  "arbeitsrecht",
  "familienrecht",
  "mietrecht",
  "strafrecht",
];
for (const locale of locales) {
  localesData[locale] = JSON.parse(
    await fs.readFile(`messages/${locale}.json`, "utf8"),
  ).ui.Services;
}
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const server = http.createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
    let filePath = path.resolve(root, `.${pathname}`);
    if (!filePath.startsWith(root)) {
      response.writeHead(403).end("Forbidden");
      return;
    }
    try {
      if ((await fs.stat(filePath)).isDirectory())
        filePath = path.join(filePath, "index.html");
    } catch {
      if (!path.extname(filePath)) filePath = path.join(filePath, "index.html");
    }
    const body = await fs.readFile(filePath);
    response.writeHead(200, {
      "content-type":
        mimeTypes[path.extname(filePath)] ?? "application/octet-stream",
      "cache-control": "no-store",
    });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

const listenPort = 4178;
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(listenPort, "127.0.0.1", resolve);
});

const browser = await chromium.launch({ headless: true });
const expectedCardsPerView = (width) =>
  width >= 1024 ? 3 : width >= 640 ? 2 : 1;
const pageLabel = (locale, page, total) =>
  localesData[locale].page
    .replace("{n}", new Intl.NumberFormat(locale).format(page + 1))
    .replace("{total}", new Intl.NumberFormat(locale).format(total));
const results = [];
let assertionCount = 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
  assertionCount += 1;
}

async function prepare(context) {
  await context.addInitScript(() => {
    sessionStorage.setItem("kanzlei-keles-intro-played", "true");
    localStorage.setItem("kanzlei-keles-language-selected", "true");
  });
}

async function waitForPage(page, locale, pageIndex, pageCount) {
  const expected = pageLabel(locale, pageIndex, pageCount);
  await page.waitForFunction(
    (value) =>
      document.querySelector(".service-slider__status")?.textContent?.trim() ===
      value,
    expected,
    { timeout: 5000 },
  );
  await page.waitForTimeout(650);
}

async function saveView(page, directory, name, selector) {
  await page.locator(selector).screenshot({
    path: path.join(directory, `${name}.png`),
    animations: "disabled",
  });
}

try {
  if (process.env.SKIP_MATRIX !== "1") {
    for (const locale of locales) {
      const localeDirectory = path.join(screenshotRoot, locale);
      await fs.mkdir(localeDirectory, { recursive: true });

      for (const width of widths) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          deviceScaleFactor: 1,
          colorScheme: "light",
        });
        await prepare(context);
        const page = await context.newPage();
        await page.goto(
          `http://127.0.0.1:${listenPort}/${locale}/slider-lab/`,
          {
            waitUntil: "networkidle",
          },
        );
        await page
          .locator(".service-slider__controls")
          .waitFor({ state: "visible" });
        await page.waitForTimeout(150);
        await page
          .locator(".service-slider__viewport")
          .scrollIntoViewIfNeeded();
        await page.waitForTimeout(700);

        const visibleCards = await page
          .locator('.service-slider__card:not([aria-hidden="true"])')
          .count();
        const expectedPerView = expectedCardsPerView(width);
        assert(
          visibleCards === expectedPerView,
          `${locale} ${width}px: expected ${expectedPerView} cards, found ${visibleCards}`,
        );
        const pageCount = Math.ceil(6 / expectedPerView);
        await waitForPage(page, locale, 0, pageCount);

        const linkCount = await page
          .locator(".service-slider__card a[data-service-card]")
          .count();
        assert(
          linkCount === 6,
          `${locale} ${width}px: expected six server-rendered service links`,
        );
        const localizedMessages = JSON.parse(
          await fs.readFile(`messages/${locale}.json`, "utf8"),
        );
        for (const id of serviceIds) {
          const service = localizedMessages.services.find(
            (item) => item.id === id,
          );
          const href = await page
            .locator(`[data-service-card="${id}"]`)
            .getAttribute("href");
          assert(
            service &&
              href === `/${locale}/${service.slug}/` &&
              (
                await fs.stat(
                  path.join(root, locale, service.slug, "index.html"),
                )
              ).isFile(),
            `${locale}: missing or mismatched route for ${id}`,
          );
        }
        const documentWidth = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        assert(
          documentWidth <= width,
          `${locale} ${width}px: horizontal overflow (${documentWidth}px document width)`,
        );

        const hiddenCard = page
          .locator('.service-slider__card[aria-hidden="true"]')
          .first();
        if (pageCount > 1) {
          assert(
            (await hiddenCard.getAttribute("inert")) !== null,
            `${locale} ${width}px: off-page card is not inert`,
          );
          const hiddenLink = hiddenCard.locator("a[data-service-card]");
          const hiddenId = await hiddenLink.getAttribute("data-service-card");
          await hiddenLink.focus();
          const focusedId = await page.evaluate(() =>
            document.activeElement?.getAttribute("data-service-card"),
          );
          assert(
            focusedId !== hiddenId,
            `${locale} ${width}px: off-page service link received keyboard focus`,
          );
          await page.locator(".service-slider__viewport").focus();
        }

        await saveView(
          page,
          localeDirectory,
          `${width}-header`,
          ".service-slider-section header",
        );
        await saveView(
          page,
          localeDirectory,
          `${width}-page-1`,
          ".service-slider__viewport",
        );

        const firstCard = page.locator('[data-service-card="auslaenderrecht"]');
        await firstCard.hover();
        await saveView(
          page,
          localeDirectory,
          `${width}-hover`,
          ".service-slider__viewport",
        );
        await firstCard.focus();
        await saveView(
          page,
          localeDirectory,
          `${width}-focus`,
          ".service-slider__viewport",
        );

        const middlePage = Math.floor(pageCount / 2);
        const dots = page.locator(
          '.service-slider__controls [role="group"] button',
        );
        await dots.nth(middlePage).click();
        await waitForPage(page, locale, middlePage, pageCount);
        await saveView(
          page,
          localeDirectory,
          `${width}-middle`,
          ".service-slider__viewport",
        );

        await dots.nth(pageCount - 1).click();
        await waitForPage(page, locale, pageCount - 1, pageCount);
        await saveView(
          page,
          localeDirectory,
          `${width}-last`,
          ".service-slider__viewport",
        );

        results.push({
          locale,
          width,
          cardsPerView: visibleCards,
          pages: pageCount,
        });
        await context.close();
      }
    }
  }

  // Navigation, looping, dots, keyboard direction, drag, resize, reduced motion.
  const desktopContext = await browser.newContext({
    viewport: { width: 375, height: 900 },
  });
  await prepare(desktopContext);
  const desktopPage = await desktopContext.newPage();
  await desktopPage.goto(`http://127.0.0.1:${listenPort}/de/slider-lab/`, {
    waitUntil: "networkidle",
  });
  await desktopPage
    .locator(".service-slider__controls")
    .waitFor({ state: "visible" });
  const status = desktopPage.locator(".service-slider__status");
  const prev = desktopPage.locator(".service-slider__arrow-button").first();
  const next = desktopPage.locator(".service-slider__arrow-button").last();
  await prev.click();
  await waitForPage(desktopPage, "de", 5, 6);
  await next.click();
  await waitForPage(desktopPage, "de", 0, 6);
  await next.click();
  await waitForPage(desktopPage, "de", 1, 6);
  assert(
    (await status.innerText()) === pageLabel("de", 1, 6),
    "Arrow navigation did not advance",
  );
  await desktopPage.locator(".service-slider__viewport").focus();
  await desktopPage.keyboard.press("ArrowRight");
  await waitForPage(desktopPage, "de", 2, 6);
  await desktopPage.keyboard.press("ArrowLeft");
  await waitForPage(desktopPage, "de", 1, 6);

  await desktopPage
    .locator(".service-slider__controls [role=group] button")
    .nth(3)
    .click();
  await waitForPage(desktopPage, "de", 3, 6);
  await desktopPage.setViewportSize({ width: 768, height: 900 });
  await desktopPage.waitForTimeout(300);
  await waitForPage(desktopPage, "de", 1, 3);
  assert(
    (await desktopPage
      .locator('[data-service-card="arbeitsrecht"]')
      .getAttribute("inert")) === null,
    "Resize did not keep the previously visible service in the active page",
  );

  await desktopPage.emulateMedia({ reducedMotion: "reduce" });
  await desktopPage
    .locator(".service-slider__controls .service-slider__arrow-button")
    .last()
    .click();
  await waitForPage(desktopPage, "de", 2, 3);
  await desktopPage
    .locator(".service-slider__controls .service-slider__arrow-button")
    .last()
    .click();
  await waitForPage(desktopPage, "de", 0, 3);
  const reducedOpacity = await desktopPage
    .locator(".service-slider__track")
    .evaluate((element) => getComputedStyle(element).opacity);
  assert(
    reducedOpacity === "1",
    "Reduced-motion transition did not finish at full opacity",
  );
  await desktopContext.close();

  const rtlContext = await browser.newContext({
    viewport: { width: 768, height: 900 },
  });
  await prepare(rtlContext);
  const rtlPage = await rtlContext.newPage();
  await rtlPage.goto(`http://127.0.0.1:${listenPort}/ar/slider-lab/`, {
    waitUntil: "networkidle",
  });
  await rtlPage
    .locator(".service-slider__controls")
    .waitFor({ state: "visible" });
  await rtlPage.locator(".service-slider__viewport").focus();
  await rtlPage.keyboard.press("ArrowRight");
  await waitForPage(rtlPage, "ar", 2, 3);
  await rtlPage.keyboard.press("ArrowLeft");
  await waitForPage(rtlPage, "ar", 0, 3);
  const rtlBoxes = await Promise.all(
    ["auslaenderrecht", "verkehrsrecht", "arbeitsrecht"].map((id) =>
      rtlPage.locator(`[data-service-card="${id}"]`).boundingBox(),
    ),
  );
  assert(
    rtlBoxes[0].x > rtlBoxes[1].x && rtlBoxes[1].x > rtlBoxes[2].x,
    "Arabic card order is not mirrored right-to-left",
  );
  await rtlContext.close();

  // Mouse drag and vertical page scrolling under touch-action: pan-y.
  const dragContext = await browser.newContext({
    viewport: { width: 375, height: 900 },
  });
  await prepare(dragContext);
  const dragPage = await dragContext.newPage();
  await dragPage.goto(`http://127.0.0.1:${listenPort}/de/slider-lab/`, {
    waitUntil: "networkidle",
  });
  await dragPage
    .locator(".service-slider__controls")
    .waitFor({ state: "visible" });
  await dragPage.locator(".service-slider__viewport").scrollIntoViewIfNeeded();
  const dragBox = await dragPage
    .locator(".service-slider__viewport")
    .boundingBox();
  const dragX = dragBox.x + dragBox.width * 0.75;
  const dragY = dragBox.y + dragBox.height * 0.45;
  await dragPage.mouse.move(dragX, dragY);
  await dragPage.mouse.down();
  await dragPage.mouse.move(dragX - 150, dragY, { steps: 8 });
  await dragPage.mouse.up();
  await waitForPage(dragPage, "de", 1, 6);
  assert(
    (
      await dragPage.locator(".service-slider__viewport").getAttribute("style")
    ).includes("pan-y"),
    "Vertical page scrolling is not preserved on touch devices",
  );
  await dragContext.close();

  const touchContext = await browser.newContext({
    viewport: { width: 375, height: 900 },
    isMobile: true,
    hasTouch: true,
  });
  await prepare(touchContext);
  const touchPage = await touchContext.newPage();
  await touchPage.goto(`http://127.0.0.1:${listenPort}/de/slider-lab/`, {
    waitUntil: "networkidle",
  });
  await touchPage
    .locator(".service-slider__controls")
    .waitFor({ state: "visible" });
  const touchViewport = touchPage.locator(".service-slider__viewport");
  await touchViewport.scrollIntoViewIfNeeded();
  const touchBox = await touchViewport.boundingBox();
  const touchSession = await touchContext.newCDPSession(touchPage);
  await touchSession.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 1,
  });

  const touchX = touchBox.x + touchBox.width * 0.8;
  const touchY = touchBox.y + Math.min(180, touchBox.height * 0.3);
  await touchSession.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: touchX, y: touchY, id: 1 }],
  });
  await touchSession.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: touchX - 160, y: touchY, id: 1 }],
  });
  await touchSession.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await waitForPage(touchPage, "de", 1, 6);

  const scrollBox = await touchViewport.boundingBox();
  const verticalX = scrollBox.x + scrollBox.width * 0.75;
  const verticalY = scrollBox.y + Math.min(300, scrollBox.height * 0.5);
  const scrollBefore = await touchPage.evaluate(() => window.scrollY);
  await touchSession.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: verticalX, y: verticalY, id: 2 }],
  });
  await touchSession.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: verticalX, y: verticalY - 180, id: 2 }],
  });
  await touchSession.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await touchPage.waitForTimeout(250);
  const scrollAfter = await touchPage.evaluate(() => window.scrollY);
  assert(
    scrollAfter > scrollBefore,
    "Vertical touch movement did not scroll the page",
  );
  await touchContext.close();

  // JavaScript-disabled fallback: all six links remain visible and usable.
  const noJsContext = await browser.newContext({
    viewport: { width: 320, height: 900 },
    javaScriptEnabled: false,
  });
  const noJsPage = await noJsContext.newPage();
  await noJsPage.goto(`http://127.0.0.1:${listenPort}/de/`, {
    waitUntil: "load",
  });
  const fallbackCards = noJsPage.locator(
    ".service-slider-section [data-service-card]",
  );
  assert(
    (await fallbackCards.count()) === 6,
    "No-JavaScript fallback does not contain all six service links",
  );
  for (let index = 0; index < 6; index += 1) {
    assert(
      await fallbackCards.nth(index).isVisible(),
      `No-JavaScript fallback link ${index + 1} is not visible`,
    );
  }
  await noJsContext.close();

  // Native image/placeholder checks and available text/control contrast pairs.
  const imageContext = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  await prepare(imageContext);
  const imagePage = await imageContext.newPage();
  await imagePage.goto(`http://127.0.0.1:${listenPort}/de/slider-lab/`, {
    waitUntil: "networkidle",
  });
  await imagePage
    .locator(".service-slider__controls")
    .waitFor({ state: "visible" });
  const imageCount = await imagePage
    .locator(".service-slider__viewport img")
    .count();
  const dimensions = await imagePage
    .locator(".service-slider__viewport img")
    .evaluateAll((images) =>
      images.slice(0, 3).map((image) => ({
        width: image.getAttribute("width"),
        height: image.getAttribute("height"),
        loading: image.getAttribute("loading"),
        decoding: image.getAttribute("decoding"),
      })),
    );
  assert(
    imageCount === 6,
    "Service photo placeholders are not rendered for all services",
  );
  const loadedImages = await imagePage
    .locator(".service-slider__viewport img")
    .evaluateAll((images) =>
      images
        .slice(0, 3)
        .every((image) => image.complete && image.naturalWidth > 0),
    );
  assert(loadedImages, "A visible service illustration failed to load");
  assert(
    dimensions.every(
      (item) =>
        item.width === "640" &&
        item.height === "853" &&
        item.loading === "lazy" &&
        item.decoding === "async",
    ),
    "Service images are missing intrinsic sizing or lazy-loading metadata",
  );
  await imageContext.close();

  const contrast = (first, second) => {
    const luminance = (hex) => {
      const channels = hex
        .match(/[a-f\d]{2}/gi)
        .map((part) => parseInt(part, 16) / 255);
      const linear = channels.map((value) =>
        value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
      );
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    };
    const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };
  const ratios = {
    bodyText: contrast("#3f4d5f", "#faf7f4"),
    goldText: contrast("#5c4b2f", "#faf7f4"),
    inactiveSegment: contrast("#89837d", "#faf7f4"),
  };
  assert(ratios.bodyText >= 4.5, "Body text does not meet WCAG AA contrast");
  assert(
    ratios.goldText >= 4.5,
    "Gold heading/action text does not meet WCAG AA contrast",
  );
  assert(
    ratios.inactiveSegment >= 3,
    "Inactive pagination indicator does not meet non-text contrast",
  );
  console.log(
    JSON.stringify(
      {
        results,
        screenshots: results.length * 6,
        assertions: assertionCount,
        contrast: ratios,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
