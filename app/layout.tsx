import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/config/site";
import deMessages from "@/messages/de.json";
import { LanguageGate } from "@/components/LanguageGate";

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: {
    default: deMessages.pages.home.title,
    template: `%s | ${site.firm}`,
  },
  description: deMessages.pages.home.description,
  icons: [
    { url: "/favicon.ico" },
    { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    {
      url: "/apple-touch-icon-180x180.png",
      sizes: "180x180",
      type: "image/png",
      rel: "apple-touch-icon",
    },
  ],
  openGraph: {
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="de"
      dir="ltr"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Mark JavaScript before paint for progressive-enhancement styles. */}
        <script
          id="js-detection"
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js');",
          }}
        />
        <noscript>
          <style>{`
            html { scroll-behavior: auto; }
          `}</style>
        </noscript>
      </head>
      <body>
        <LanguageGate />
        {children}
      </body>
    </html>
  );
}
