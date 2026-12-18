import { ButtonLink, Container, Heading, Text } from "@/components/ui";
import { content } from "@/content";

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-empty-state bg-paper grid content-center px-5 py-16 sm:px-8 lg:px-12"
    >
      <Container className="grid justify-items-start gap-4">
        <p className="tracking-eyebrow text-champagne-800 text-xs font-semibold uppercase">
          404
        </p>
        <Heading level="h1">{content.de.ui.notFoundHeading}</Heading>
        <Text>{content.de.ui.notFoundBody}</Text>
        <ButtonLink href="/de/">Zur Startseite</ButtonLink>
      </Container>
    </main>
  );
}
