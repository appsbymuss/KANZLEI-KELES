import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Choose your language | Kanzlei Keles",
  robots: { index: false, follow: true },
};

export default function RootPage() {
  return (
    <main aria-label="Language selection">
      <noscript>
        <section className="mx-auto grid min-h-screen max-w-xl content-center gap-6 p-8 text-center">
          <h1 className="font-serif text-4xl">Choose your language</h1>
          <p>Please select a language to enter Kanzlei Keles.</p>
          <nav aria-label="Available languages" className="grid gap-3">
            <Link href="/de/">Deutsch</Link>
            <Link href="/en/">English</Link>
            <Link href="/tr/">Türkçe</Link>
            <Link href="/ar/" lang="ar" dir="rtl">
              العربية
            </Link>
          </nav>
        </section>
      </noscript>
    </main>
  );
}
