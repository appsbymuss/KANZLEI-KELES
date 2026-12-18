import type { Locale } from "@/config/site";

export function useDirection(locale: Locale) {
  const rtl = locale === "ar";
  return { rtl, direction: rtl ? ("rtl" as const) : ("ltr" as const), sign: rtl ? -1 : 1 };
}
