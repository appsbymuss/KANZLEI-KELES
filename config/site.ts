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
  calendlyUrl: "https://calendly.com/kanzleikeles/30min",
  analytics: {
    enabled: true,
    containerId: "GTM-KTLXF8LJ",
  },
  contactApiUrl:
    process.env.NODE_ENV === "development"
      ? (process.env.NEXT_PUBLIC_CONTACT_API_URL ?? "/api/contact")
      : "/api/contact",
} as const;

export const locales = ["de", "en", "tr", "ar"] as const;
export type Locale = (typeof locales)[number];
