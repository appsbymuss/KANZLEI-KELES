import { z } from "zod";

export const contentSchema = z.object({
  locale: z.enum(["de", "en", "tr", "ar"]),
  languageName: z.string().min(1),
  nav: z.object({
    home: z.string(),
    about: z.string(),
    fees: z.string(),
    contact: z.string(),
    downloads: z.string(),
    appointment: z.string(),
    services: z.string(),
    languages: z.string(),
    imprint: z.string(),
    privacy: z.string(),
    cookies: z.string(),
    convenience: z.string(),
  }),
  routes: z.record(z.string(), z.string()),
  ui: z.object({
    skipLink: z.string(),
    mainNavigation: z.string(),
    languageSwitcher: z.string(),
    lawyerLabel: z.string(),
    professionalTitle: z.string(),
    countryName: z.string(),
    openingHoursTodo: z.string(),
    homeLocation: z.string(),
    menuLabel: z.string(),
    legalLinks: z.string(),
    quickContact: z.string(),
    analyticsDisabled: z.string(),
    sliderPrevious: z.string(),
    sliderNext: z.string(),
    readMore: z.string(),
    faqHeading: z.string(),
    faqDraft: z.string(),
    downloadPdf: z.string(),
    downloadVcard: z.string(),
    analyticsLabel: z.string(),
    call: z.string(),
    notFoundHeading: z.string(),
    notFoundBody: z.string(),
    websiteField: z.string(),
    slideRole: z.string(),
    carouselRole: z.string(),
    homeIntro: z.string(),
    aboutTeaser: z.string(),
    language: z.string(),
    contactCta: z.string(),
    formTitle: z.string(),
    noSensitive: z.string(),
    consentTitle: z.string(),
    consentText: z.string(),
    accept: z.string(),
    reject: z.string(),
    settings: z.string(),
    save: z.string(),
    firstName: z.string(),
    lastName: z.string(),
    email: z.string(),
    phone: z.string(),
    area: z.string(),
    subject: z.string(),
    message: z.string(),
    preferredLanguage: z.string(),
    privacyConsent: z.string(),
    send: z.string(),
    success: z.string(),
    error: z.string(),
    allServices: z.string(),
    appointmentIntro: z.string(),
    stepperTitle: z.string(),
    Services: z.object({
      eyebrow: z.string(),
      title: z.string(),
      intro: z.string(),
      carousel: z.string(),
      prev: z.string(),
      next: z.string(),
      page: z.string(),
      goTo: z.string(),
      all: z.string(),
      items: z.record(
        z.string(),
        z.object({
          title: z.string(),
          description: z.string(),
          topics: z.array(z.string()).min(1).max(3),
          cta: z.string(),
        }),
      ),
    }),
    hero: z.object({
      carouselLabel: z.string(),
      slideLabel: z.string(),
      ofLabel: z.string(),
      controlsLabel: z.string(),
      prevLabel: z.string(),
      nextLabel: z.string(),
      playLabel: z.string(),
      pauseLabel: z.string(),
      progressLabel: z.string(),
      progressAriaLabel: z.string(),
      reducedMotionLabel: z.string(),
      alt1: z.string(),
      alt2: z.string(),
      alt3: z.string(),
      alt4: z.string(),
      alt5: z.string(),
      caption1: z.string(),
      caption2: z.string(),
      caption3: z.string(),
      caption4: z.string(),
      caption5: z.string(),
      label: z.string(),
      prev: z.string(),
      next: z.string(),
      pause: z.string(),
      play: z.string(),
      goTo: z.string(),
      status: z.string(),
      call: z.string(),
      slides: z.object({
        kanzlei: z.object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          cta: z.string(),
        }),
        ausland: z.object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          cta: z.string(),
        }),
        arbeit: z.object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          cta: z.string(),
        }),
        familie: z.object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          cta: z.string(),
        }),
        kontakt: z.object({
          eyebrow: z.string(),
          title: z.string(),
          text: z.string(),
          cta: z.string(),
        }),
      }),
    }),
  }),
  pages: z.record(
    z.string(),
    z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      heading: z.string().min(1),
      intro: z.string().min(1),
      items: z
        .array(z.object({ title: z.string(), text: z.string() }))
        .default([]),
      faqs: z
        .array(z.object({ question: z.string(), answer: z.string() }))
        .default([]),
      faqSections: z
        .array(
          z.object({
            heading: z.string().min(1),
            faqs: z
              .array(z.object({ question: z.string(), answer: z.string() }))
              .min(1),
          }),
        )
        .default([]),
      faqVerifiedLabel: z.string().optional(),
    }),
  ),
  services: z
    .array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        summary: z.string().min(1),
        slug: z.string().min(1),
        intro: z.string().min(1),
        subservices: z
          .array(
            z.object({
              title: z.string(),
              text: z.string(),
              anchor: z.string(),
            }),
          )
          .min(1),
        faqs: z
          .array(z.object({ question: z.string(), answer: z.string() }))
          .min(3)
          .max(5),
      }),
    )
    .min(1),
  studySteps: z
    .array(z.object({ heading: z.string(), text: z.string() }))
    .length(5),
});

export type SiteContent = z.infer<typeof contentSchema>;
