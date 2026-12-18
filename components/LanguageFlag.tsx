import type { Locale } from "@/config/site";

export function LanguageFlag({
  locale,
  className,
}: {
  locale: Locale;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 16"
      fill="none"
      focusable="false"
    >
      {locale === "de" && (
        <>
          <rect width="24" height="16" fill="#FFCE00" />
          <path d="M0 0h24v10.67H0z" fill="#D00" />
          <path d="M0 0h24v5.33H0z" fill="#111" />
        </>
      )}

      {locale === "en" && (
        <>
          <rect width="24" height="16" fill="#012169" />
          <path d="m0 0 24 16M24 0 0 16" stroke="#FFF" strokeWidth="3.2" />
          <path d="m0 0 24 16M24 0 0 16" stroke="#C8102E" strokeWidth="1.2" />
          <path d="M12 0v16M0 8h24" stroke="#FFF" strokeWidth="5" />
          <path d="M12 0v16M0 8h24" stroke="#C8102E" strokeWidth="2.6" />
        </>
      )}

      {locale === "tr" && (
        <>
          <rect width="24" height="16" fill="#E30A17" />
          <circle cx="9" cy="8" r="4.5" fill="#FFF" />
          <circle cx="10.5" cy="7" r="3.6" fill="#E30A17" />
          <path
            d="m16.4 5.1.8 1.9 2.1.15-1.6 1.35.5 2.05-1.8-1.1-1.8 1.1.5-2.05-1.6-1.35 2.1-.15.8-1.9Z"
            fill="#FFF"
          />
        </>
      )}

      {locale === "ar" && (
        <>
          <rect width="24" height="16" fill="#006C35" />
          <text
            x="12"
            y="7.5"
            fill="#FFF"
            fontFamily="serif"
            fontSize="2.5"
            textAnchor="middle"
            direction="rtl"
          >
            لا إله إلا الله محمد رسول الله
          </text>
          <path
            d="M4 11.5h15.7l1.3-.8m-3.2.8 1.5 1.1M6 10.8v1.4"
            stroke="#FFF"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth=".65"
          />
        </>
      )}
    </svg>
  );
}
