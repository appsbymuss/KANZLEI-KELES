export const site = {
  origin: process.env.NEXT_PUBLIC_SITE_URL || "https://www.kanzlei-keles.de",
  firm: "Kanzlei Keles",
  lawyer: "Rechtsanwältin Huriye Keles",
  address: {
    street: "Landwehrstraße 26",
    postalCode: "86165",
    city: "Augsburg",
    country: "Deutschland",
  },
  phone: "+49 1525 4673186",
  email: "kanzleikeles@gmail.com",
  whatsapp: "4915254673186",
  analytics: {
    enabled: false,
    measurementId: process.env.NEXT_PUBLIC_GA_ID ?? "",
  },
  emailjs: {
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "",
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "",
    templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "",
    autoReplyTemplateId:
      process.env.NEXT_PUBLIC_EMAILJS_AUTO_REPLY_TEMPLATE_ID ?? "",
  },
} as const;

export const locales = ["de", "en", "tr", "ar"] as const;
export type Locale = (typeof locales)[number];
