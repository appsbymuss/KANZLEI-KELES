# Kanzlei Keles â€” static website

## Assumptions and architecture

- `https://www.kanzlei-keles.de` is an unconfirmed canonical-domain assumption. Set `NEXT_PUBLIC_SITE_URL` to the actual domain before building and update `deploy/nginx.conf` consistently.
- The actual hosting provider, server-log retention period, EmailJS configuration and Google Analytics property were not supplied. Visible square-bracket placeholders remain in the legal draft. Analytics is disabled by default, and EmailJS is inactive until all three IDs are configured; the form then offers `mailto:` and WhatsApp alternatives.
- German is the source language. EN/TR/AR are convenience translations; German legal copy is binding and all language versions require review by the lawyer before launch. Arabic uses RTL direction.
- Styling uses Tailwind CSS v4 with its official PostCSS integration, CSS `@theme` tokens and a small typed component library in `components/ui/`.
- Motion uses the `motion` package with LazyMotion/domAnimation, and Lucide React icons use individual named imports through `components/ui/AppIcon.tsx`.
- The brand palette follows the supplied navy/gold/cream/steel/bordeaux letterhead values. Cormorant Garamond, Inter, and Noto Sans Arabic are locally bundled through `next/font/local`; no Google Font requests are made.
- No portrait, testimonial, rating, result claim or office coordinate was invented. The client-specified `content/source/` directory is absent; runtime text is based on the existing locale content files copied into `/messages/`. Have the lawyer compare German legal copy against the authoritative originals before launch.

## Project structure

```text
app/                     App Router routes, metadata, sitemap and robots
app/[locale]/             Localized static routes
components/               Reusable components, motion wrappers, UI primitives
config/site.ts            Firm details, analytics and EmailJS flags
messages/{de,en,tr,ar}.json Localized navigation, UI, page, service and FAQ data
content/                  Zod schema and validated static message loader
lib/                      Shared className and motion helpers
deploy/                   Nginx and SSH/rsync deployment examples
docs/                     Launch and review checklist
public/                   Fonts, PDF placeholder, vCard and host config
scripts/                  Image optimization, export localization and generators
templates/                Copyable EmailJS HTML template
```

Next.js 16 App Router uses `output: "export"`, `trailingSlash: true`, `images.unoptimized`, route `generateStaticParams`, static metadata, and Zod validation of each locale's `/messages` JSON. `npm run build` exports pre-rendered HTML to `out/`; it does not require a Node server in production. The root `/` file is a noindex static meta-refresh page with a link/noscript fallback; Nginx separately handles the root redirect.

## Run locally

Requires Node.js 20.9+ and npm.

```sh
npm ci
npm run dev
```

Copy `.env.example` to `.env.local` and set the verified site origin. EmailJS public key, service ID and template ID are public browser identifiers, not secrets. Do not enable analytics until its consent and privacy details have been reviewed. Current feature flags live in `config/site.ts`.

## Content and extension

- Edit `messages/{locale}.json` for page titles/descriptions, localized slugs, page copy, service summaries, sub-services, FAQ drafts, process steps, UI labels and download labels. Zod validation runs during import/build; each locale needs the same route keys and service IDs.
- Add a static page by adding its translated route and `pages` entry in all four locale JSON files. Route rendering and `generateStaticParams` consume those route entries automatically.
- Add a service with `npm run new:service -- new-id slug-de slug-en slug-tr slug-ar`. Complete all `[TRANSLATE]` fields in all four JSON files; the validator rejects unfinished service markers. Add at least one sub-service and 3â€“5 FAQ drafts per locale.
- Add sub-services as `{ "title", "text", "anchor" }` entries; use a unique URL-safe anchor in every locale. FAQ entries use `{ "question", "answer" }`.
- Add a download under `public/` and a translated item in every locale's `pages.downloads.items`. Replace `public/downloads/vollmacht-fachkraefteverfahren-placeholder.pdf` only with a lawyer-approved form. `public/kanzlei-keles.vcf` is the generated contact card.
- Add a language by updating `config/site.ts`, the static imports/validation in `content/index.ts`, a complete `messages/{locale}.json`, localized routes, UI strings, font/direction setup, and static-generation metadata.

## Images and static build

```sh
npm run build
npm run typecheck
npm run lint
node scripts/audit-export.mjs
```

The build runs `scripts/optimize-images.mjs` before `next build`, then localizes exported `<html lang>` and `dir` attributes. Put original raster assets in `assets/images/`; the Sharp script creates AVIF/WebP variants at 480, 960 and 1600 px under `public/images/`. Use `components/Img.tsx` with an image basename and explicit intrinsic width/height. There are currently no raster source images, so the hero uses a CSS architectural treatment only. No Next image optimization endpoint is used.

The audit checks all exported locale documents for exactly one H1, unique titles/descriptions, canonical and hreflang links, internal links/anchors, valid JSON-LD, no initial third-party resources, correct `lang`/`dir`, and root-only meta refresh. The requested current export has 16 HTML files per locale (home, 15 localized content routes); `out/404.html` is the static fallback.

## Contact form and confidentiality

The contact form uses React Hook Form + Zod, EmailJS browser delivery, a hidden honeypot and a simple 30-second localStorage throttle. The throttle is client-side and can be bypassed; static export cannot provide server-side validation or abuse protection. The EmailJS template to copy into the service dashboard is `templates/emailjs-template.html`.

Do not request confidential files or sensitive case details through this form. Routing legal inquiries through a third-country form service raises confidentiality and secrecy questions under Â§ 43a(2) BRAO, Â§ 203 StGB and Â§ 43e BRAO. Before configuring EmailJS, have counsel review the processor relationship, access controls, contract, actual data flows, US-transfer basis and safeguards. An EU-hosted form or an agreed direct/encrypted channel is an alternative to assess. The plain email fallback is not represented as encrypted.

## Hosting and deployment

The export cannot implement request-time middleware, server redirects/headers, API routes, runtime cookies, dynamic server behavior, server-side form handling, or Next image optimization. The Linux VPS/Nginx layer provides HTTPS, redirects, headers, compression, cache policy, error handling and static file serving. Replace `example.de` and certificate paths in `deploy/nginx.conf` before installing it. Its `map` directives belong in Nginx's `http {}` context. The config redirects HTTP to HTTPS, `www` to the chosen apex, and `/` to the supported leading `Accept-Language` locale (German by default); `public/_redirects` and `_headers` are host-specific starting points for Cloudflare Pages/Netlify.

### Ubuntu/Debian VPS with Nginx and Certbot

Point both domain records to the EU/German VPS. Initially install only the HTTP challenge server from `deploy/nginx.conf`, then issue the certificate:

```sh
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
sudo mkdir -p /var/www/certbot /var/www/kanzlei/releases
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d example.de -d www.example.de
sudo systemctl enable --now certbot.timer
sudo certbot renew --dry-run
```

After issuance, enable the HTTPS server blocks, replace `example.de`, set the document root to `/var/www/kanzlei/current`, and run:

```sh
sudo nginx -t
sudo systemctl reload nginx
```

`deploy/deploy.sh` runs `npm ci`, lint, typecheck and build, then rsyncs `out/` to a timestamped release and atomically switches the `current` symlink. Set `SERVER=deploy@example.de` and verify SSH permissions before running it. Retain the five newest releases for rollback. Nginx enables gzip; Brotli directives should only be enabled if the selected Nginx package has the Brotli module installed.

For Cloudflare Pages/Netlify, use build command `npm ci && npm run lint && npm run typecheck && npm run build` and publish directory `out`. Verify that the provider applies its `_headers`/`_redirects`, TLS and cache rules as intended.

## EmailJS template fields

Configure the template with `firstName`, `lastName`, `email`, `phone`, `area`, `subject`, `language`, `privacy` and `message`. Use the template in `templates/emailjs-template.html`; verify escaped HTML output and recipient restrictions in EmailJS before enabling delivery.

## Required review before launch

- Confirm the domain and www/apex policy; set `NEXT_PUBLIC_SITE_URL` before export.
- Replace `[Hosting-Anbieter: noch zu ergÃ¤nzen]`, `[Speicherdauer: noch zu ergÃ¤nzen]`, transfer-guarantee and other bracketed placeholders using verified operational details; update privacy text for the actual host, email, consent and analytics configuration.
- Confirm whether EmailJS may be used for confidential legal inquiries; otherwise choose an EU-hosted alternative. Configure and test the service only after the confidentiality review.
- Keep `analytics.enabled` false until GA4, consent, privacy text and the configured measurement ID are lawyer-approved. With the flag false, both consent UI and analytics scripts are omitted.
- Replace the PDF placeholder with the approved power of attorney. Confirm font licensing if a specific display font is desired.
- Lawyer review all German service, FAQ, privacy and legal copy and all convenience translations. Verify the supplied DDG, professional rules, bar association, insurance and dispute-resolution disclosures.
- Content review notes: â€œErtreilungâ€ â†’ â€œErteilungâ€; â€œMieterechtâ€ â†’ â€œMietrechtâ€; â€œTennancy Lawâ€ â†’ â€œTenancy Lawâ€; â€œCoockie Einstellungenâ€ â†’ â€œCookie-Einstellungenâ€. Source text says â€œUnser Teamâ€ while identifying one lawyer; confirm that wording. Substantiate or revise â€œumfangreiche Erfahrungâ€ before publication.
- Register the verified sitemap in Google Search Console and Bing Webmaster Tools; verify Google Business Profile, anwalt.de and local directories without adding unverified ratings, opening hours or service-area claims.
- Verify at 360 px through 4K, keyboard access, reduced motion, mobile menu, Arabic RTL, consent reject/withdraw, and the form's error/success/fallback states. Run Lighthouse after deployment.

## Static-export limits

Static export emits files only. It cannot dynamically redirect/serve headers, authenticate, keep secrets in browser code, enforce request-time rate limits, receive form posts without a third party, read request cookies, or create runtime pages. EmailJS is a browser-to-third-party call; if no credentials are configured, the form reports delivery failure and users can use the visible mailto/WhatsApp alternatives. Nginx or the static host must provide HTTPS, redirects, headers, caching and compression.
