import { ServicesSlider } from "@/components/sections/ServicesSlider/ServicesSlider";
import { content, getLocalizedPath } from "@/content";
import { Container, Heading, Text, ButtonLink } from "@/components/ui";
import { locales, type Locale } from "@/config/site";

export default async function SliderLabPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  return (
    <main id="main-content" tabIndex={-1} className="bg-paper min-h-screen">
      <section className="bg-navy-950 text-paper px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <Container>
          <Heading tone="inverse">Slider Lab</Heading>
          <Text tone="inverse" className="mt-4 max-w-2xl">
            Test page for the ServicesSlider component. Use the controls below
            to test different configurations.
          </Text>
          <div className="mt-8 flex flex-wrap gap-4">
            {locales.map((lang) => (
              <ButtonLink
                key={lang}
                variant={lang === locale ? "primary" : "secondary"}
                href={getLocalizedPath(lang, "sliderLab")}
              >
                {content[lang].languageName}
              </ButtonLink>
            ))}
          </div>
        </Container>
      </section>

      <section className="px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <Container>
          <div className="mb-8 max-w-2xl space-y-3">
            <Heading level="h3">Responsive slider preview</Heading>
            <Text tone="caption">
              Resize this page to check the one-, two- and three-card layouts,
              navigation, focus states and RTL rendering.
            </Text>
          </div>
        </Container>
      </section>

      {/* Render the slider with URL-controlled props */}
      <ServicesSlider locale={locale} />

      <section className="bg-neutral-100 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <Container>
          <Heading level="h3">Breakpoint Test Matrix</Heading>
          <Text tone="caption" className="mt-2 max-w-3xl">
            Test at these widths: 320, 375, 414, 768, 1024, 1280, 1536, 1920,
            2560px. Test both LTR (de/en/tr) and RTL (ar). Verify: first page,
            middle page, last page, mid-drag, hover state and focus state. Test
            touch swipe, mouse drag and keyboard.
          </Text>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { w: 320, label: "Mobile S" },
              { w: 375, label: "Mobile M" },
              { w: 414, label: "Mobile L" },
              { w: 768, label: "Tablet" },
              { w: 1024, label: "Desktop S" },
              { w: 1280, label: "Desktop M" },
              { w: 1536, label: "Desktop L" },
              { w: 1920, label: "Desktop XL" },
              { w: 2560, label: "Ultrawide" },
            ].map(({ w, label }) => (
              <div
                key={w}
                className="rounded-card border-line bg-surface p-4 text-center"
              >
                <p className="text-navy-900 font-semibold">{label}</p>
                <p className="text-champagne-700 font-mono">{w}px</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}
