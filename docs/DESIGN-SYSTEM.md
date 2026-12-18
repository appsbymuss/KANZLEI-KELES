# Kanzlei Keles design system

## Foundations

Tailwind CSS v4 is compiled through `@tailwindcss/postcss`; design tokens are declared in `app/globals.css` with `@theme`. There is no runtime CSS-in-JS. The palette is derived from the letterhead. Body text uses navy, muted navy, or neutral shades; the light gold accent is reserved for decoration and large marks. Interactive/small gold text uses darker `champagne-600/700` tones.

| Token family    | Values                                                                                                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Navy            | 50 `#F8F9FA`, 100 `#CFD2D7`, 200 `#BFC4CB`, 300 `#9FA6AF`, 400 `#87919E`, 500 `#6F7987`, 600 `#3F4D5F`, 700 `#0C1A2C`, 800 `#091321`, 900 `#0F2037`, 950 `#060D16`           |
| Gold/champagne  | 50 `#FCFBF9`, 100 `#EBE5DC`, 200 `#D7CBB9`, 300 `#C2B195`, 400 `#AE9772`, 500 `#9A7D4F`, 600 `#7B643F`, 700 `#5C4B2F`, 800 `#493B25`, 900 `#342A1B`                          |
| Cream / neutral | Cream `#F2EBE3`; neutral 50 `#FCFBF9`, 100 `#FAF7F4`, 200 `#F5EFE9`, 300 `#C2BCB6`, 400 `#A7A19B`, 500 `#89837D`, 600 `#6C6863`, 700 `#514D49`, 800 `#393633`, 900 `#252321` |
| Secondary       | Steel `#4F6C9A`, 700 `#3F5A85`, 300 `#A9B8D0`, 100 `#DCE3EE`; Bordeaux `#7A2E3B`, 700 `#5E2230`, 300 `#C9969F`, 100 `#F1E3E5`                                                |
| Fonts           | Inter body, Cormorant Garamond 300/400 headings, Noto Naskh Arabic for Arabic locale; all are bundled locally through `next/font/local`                                       |
| Spacing         | 1 unit = 4px; use Tailwind multiples 1, 2, 3, 4, 6, 8, 12, 16, 24, 32                                                                                                        |
| Type            | Body 16/28, caption 14/24, lead fluid 16–19/1.7, heading fluid 34–58/1.12, display fluid 48–102/1.08                                                                         |
| Radius / depth  | Control 2.4px, card 5.6px; card shadow `0 12px 32px / 8%`, menu shadow `0 20px 60px / 12%`                                                                                   |
| Widths          | Main content max 1216px; legal prose max 72ch; headings max 14ch                                                                                                             |

Primary accessibility contrast checks for the implemented brand combinations: navy `#0F2037` on cream `#F2EBE3` is 13.86:1; muted navy `#3F4D5F` on cream is 7.29:1; gold-600 `#7B643F` on cream is 4.75:1; gold-700 `#5C4B2F` on cream is 7.10:1; champagne-300 `#C2B195` on navy is 7.81:1; cream on navy is 13.86:1; white on gold-600 is 5.62:1. Gold-500 on cream is decorative only and must not be used for small body text.

Arabic uses `dir="rtl"`, the local Arabic font, 1.8 body line-height, natural joining (normal letter spacing), and logical margin/padding/border utilities. Directional icons use Tailwind `rtl:` variants.

## Components

- `Button` / `ButtonLink`: `primary`, `secondary`, `ghost`; `sm`, `md`, `lg`.
- `Card`, `Badge`, `Container`, `Section`, `Heading`, `Text`, `SectionHeading`, `Prose`, `IconWrapper`: typed composition primitives in `components/ui/`.
- `AppIcon`: accepts a tree-shaken `LucideIcon` and `size`, `color`, `strokeWidth`, `className`, and optional `ariaLabel` props.
- Layout: header, native-details mobile navigation, language switcher, structured footer, floating mobile call/WhatsApp controls.
- Content patterns: service card/slider, service sub-service cards, study-process steps, FAQ details, legal TOC/prose, validated contact form, consent panel.
- Motion: `MotionProvider` configures `LazyMotion` and reduced-motion behavior; `Reveal`, `MaskText`, `Stagger`, `StaggerItem`, `ParallaxLayer`, `MotionRule`, `Magnetic`, `TiltCard`, `MotionHeader`, `ScrollProgress`, the optional cursor, and Lenis are isolated client effects. `PracticeMarquee` pauses on hover/focus and becomes static for reduced motion. The carousel defaults to no autoplay and keeps server-rendered slide content.
- Visual details: placeholder dark/light KK logos, an SVG letterhead corner motif, a low-opacity grain overlay, `ImageFrame` for future client-supplied photography, and a hidden localized design-system/motion-lab preview.

## Section and service authoring rules

1. Keep all visible and accessible copy in `/messages/{de,en,tr,ar}.json`; German is authoritative. Do not add UI copy directly to components. The existing `/content/source/` folder was not present in the supplied workspace, so the current localized source data must be checked against the client's originals before launch.
2. Preserve identical route keys, page keys, service IDs, sub-service anchor structures, FAQ counts, and process-step counts across locales. `content/schema.ts` validates messages at build time.
3. Use one primary CTA per section, with secondary links as text or outlined controls. Keep one H1 per page, natural section rhythm, short paragraphs, and the prescribed card/section primitives.
4. Add a new service via `npm run new:service -- id slug-de slug-en slug-tr slug-ar`, then complete all translated fields in each locale message before the build. Avoid introducing claims or facts that the client did not provide.
5. Legal pages use content-driven heading anchors and print styles. Keep all unresolved client details explicit as `[TODO: ...]`; the German notice and privacy text require lawyer review before publication.
6. Icons must be individual named imports from `lucide-react`, wrapped in `AppIcon` or `IconWrapper`; default stroke is 1.75 and interactive icons need accessible names.

## Refactoring UI application checklist

- [x] Content-first hierarchy, one primary action per section, and quiet secondary text.
- [x] Central palette, spacing, type, width, radius, and shadow tokens.
- [x] Start-aligned long-form text with constrained reading width and generous leading.
- [x] Warm, tinted, and dark section rhythm; muted navy rather than pure black.
- [x] Cards use consistent surfaces and restrained borders/shadows; accent line is reserved for hover/focus.
- [x] Interactive controls have visible focus and disabled states and 44px minimum targets.
- [x] Forms retain visible labels and have visible error/success messaging.
- [x] RTL uses logical layout and mirrored directional icons; Arabic letter spacing is reset.
- [x] No invented photography, reviews, testimonials, ratings, outcomes, or opening-hour claims.
- [x] Contrast ratios checked for the main navy/cream/gold combinations above.
- [x] Browser layout checked at 360/768/1280/1920px in German and Arabic; no document-level horizontal overflow. Slider remains independently horizontally scrollable.
- [ ] CPU-throttled 55+ fps and Lighthouse thresholds must be re-measured on the production host; Lighthouse CLI is not installed in the workspace.
