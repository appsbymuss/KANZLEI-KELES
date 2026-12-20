"use client";

import emailjs from "@emailjs/browser";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRef, useState } from "react";
import * as m from "motion/react-m";
import { site, type Locale } from "@/config/site";
import { content } from "@/content";
import { Button, Heading } from "@/components/ui";

const formSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.email(),
  phone: z.string().max(40),
  area: z.string().min(1),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(4000),
  language: z.enum(["de", "en", "tr", "ar"]),
  privacy: z.literal("yes"),
  website: z.string(),
});

type FormInput = z.input<typeof formSchema>;

const fieldBase =
  "min-h-11 w-full rounded-control border bg-surface px-3 py-2 text-base leading-6 text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-700";

function formFieldClass(invalid: boolean) {
  return `${fieldBase} ${invalid ? "border-error" : "border-neutral-300"}`;
}

export function ContactForm({
  locale,
  privacyUrl,
}: {
  locale: Locale;
  privacyUrl: string;
}) {
  const ui = content[locale].ui;
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"idle" | "sent" | "error">("idle");
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phone: "",
      area: "",
      language: locale,
      subject: "",
      message: "",
      website: "",
    },
  });

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await handleSubmit(async (values) => {
      const form = formRef.current;
      if (
        !form ||
        !content[locale].services.some((service) => service.id === values.area)
      ) {
        setStatus("error");
        return;
      }
      if (values.website) {
        setStatus("error");
        return;
      }
      const rateLimitKey = "kanzlei-keles-form-last-submit";
      try {
        const last = Number(window.localStorage.getItem(rateLimitKey) ?? 0);
        if (Date.now() - last < 30_000) {
          setStatus("error");
          return;
        }
      } catch {
        // Continue if storage is unavailable; this is only a convenience throttle.
      }

      setBusy(true);
      try {
        if (
          !site.emailjs.publicKey ||
          !site.emailjs.serviceId ||
          !site.emailjs.templateId
        ) {
          throw new Error(
            "EmailJS is not configured; use the email fallback below.",
          );
        }
        await emailjs.sendForm(
          site.emailjs.serviceId,
          site.emailjs.templateId,
          form,
          {
            publicKey: site.emailjs.publicKey,
          },
        );
        if (site.emailjs.autoReplyTemplateId) {
          try {
            await emailjs.sendForm(
              site.emailjs.serviceId,
              site.emailjs.autoReplyTemplateId,
              form,
              {
                publicKey: site.emailjs.publicKey,
              },
            );
          } catch (error) {
            // The enquiry was delivered; don't report it as failed just because
            // the optional acknowledgement email could not be sent.
            console.error("EmailJS auto-reply failed", error);
          }
        }
        try {
          window.localStorage.setItem(rateLimitKey, String(Date.now()));
        } catch {
          // Submission succeeded; persistence is not required for the response.
        }
        reset({
          phone: "",
          area: "",
          language: locale,
          subject: "",
          message: "",
          website: "",
        });
        form.reset();
        setStatus("sent");
      } catch {
        setStatus("error");
      } finally {
        setBusy(false);
      }
    })(event);
  }

  const services = content[locale].services;
  return (
    <form ref={formRef} className="grid gap-6" onSubmit={submit} noValidate>
      <Heading level="h2" className="text-2xl">
        {ui.formTitle}
      </Heading>
      <div className="grid gap-4 sm:grid-cols-2">
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold"
          htmlFor="contact-first-name"
        >
          {ui.firstName}
          <input
            id="contact-first-name"
            autoComplete="given-name"
            maxLength={100}
            className={formFieldClass(Boolean(errors.firstName))}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={
              errors.firstName ? "contact-first-name-error" : undefined
            }
            {...register("firstName")}
          />
          {errors.firstName && (
            <span className="text-error text-sm" id="contact-first-name-error">
              {ui.error}
            </span>
          )}
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold"
          htmlFor="contact-last-name"
        >
          {ui.lastName}
          <input
            id="contact-last-name"
            autoComplete="family-name"
            maxLength={100}
            className={formFieldClass(Boolean(errors.lastName))}
            aria-invalid={Boolean(errors.lastName)}
            {...register("lastName")}
          />
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold"
          htmlFor="contact-email"
        >
          {ui.email}
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            maxLength={254}
            className={formFieldClass(Boolean(errors.email))}
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold"
          htmlFor="contact-phone"
        >
          {ui.phone}
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            className={formFieldClass(Boolean(errors.phone))}
            {...register("phone")}
          />
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold"
          htmlFor="contact-area"
        >
          {ui.area}
          <select
            id="contact-area"
            className={formFieldClass(Boolean(errors.area))}
            aria-invalid={Boolean(errors.area)}
            {...register("area")}
          >
            <option value="">—</option>
            {services.map((service) => (
              <option value={service.id} key={service.id}>
                {service.title}
              </option>
            ))}
          </select>
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold"
          htmlFor="contact-language"
        >
          {ui.preferredLanguage}
          <select
            id="contact-language"
            className={formFieldClass(false)}
            {...register("language")}
          >
            {(["de", "en", "tr", "ar"] as const).map((language) => (
              <option key={language} value={language}>
                {content[language].languageName}
              </option>
            ))}
          </select>
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold sm:col-span-2"
          htmlFor="contact-subject"
        >
          {ui.subject}
          <input
            id="contact-subject"
            maxLength={160}
            className={formFieldClass(Boolean(errors.subject))}
            aria-invalid={Boolean(errors.subject)}
            {...register("subject")}
          />
        </label>
        <label
          className="text-navy-900 grid gap-2 text-sm font-semibold sm:col-span-2"
          htmlFor="contact-message"
        >
          {ui.message}
          <textarea
            id="contact-message"
            rows={6}
            minLength={10}
            maxLength={4000}
            className={`${formFieldClass(Boolean(errors.message))} min-h-40 resize-y`}
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />
        </label>
      </div>
      <label className="sr-only" aria-hidden="true" htmlFor="contact-website">
        {ui.websiteField}
        <input
          id="contact-website"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </label>
      <label
        className="text-ink flex items-start gap-3 text-sm leading-6"
        htmlFor="contact-privacy"
      >
        <input
          id="contact-privacy"
          className="accent-navy-900 mt-1 size-5 shrink-0"
          type="checkbox"
          value="yes"
          aria-invalid={Boolean(errors.privacy)}
          {...register("privacy")}
        />
        <span>
          {ui.privacyConsent}{" "}
          <a href={privacyUrl}>{content[locale].nav.privacy}</a>
        </span>
      </label>
      {Object.keys(errors).length > 0 && (
        <m.p
          className="text-error text-sm"
          role="alert"
          initial={{ opacity: 0, y: 1 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
        >
          {ui.error}
        </m.p>
      )}
      <p className="rounded-card border-champagne-500 bg-champagne-50 border-s-2 p-4 text-sm leading-6 text-neutral-800">
        {ui.noSensitive}
      </p>
      <Button type="submit" disabled={busy || status === "sent"}>
        {busy ? "…" : status === "sent" ? ui.success : ui.send}
      </Button>
      {status !== "idle" && (
        <m.p
          role="status"
          className={
            status === "sent"
              ? "text-success text-sm font-medium"
              : "text-error text-sm font-medium"
          }
          initial={{ opacity: 0, y: 1 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
        >
          {status === "sent" ? ui.success : ui.error}
        </m.p>
      )}
      <p className="text-sm text-neutral-700">
        <a href={`mailto:${site.email}`}>{site.email}</a> ·{" "}
        <a
          href={`https://wa.me/${site.whatsapp}`}
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp
        </a>
      </p>
    </form>
  );
}
