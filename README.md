# Kanzlei Keles â€” static website

## Assumptions and architecture

- `https://www.kanzlei-keles.de` is an unconfirmed canonical-domain assumption. Set `NEXT_PUBLIC_SITE_URL` to the actual domain before building and update `deploy/nginx.conf` consistently.
- The actual hosting provider, server-log retention period, Brevo sender verification and Google Analytics property require confirmation. Analytics is disabled by default. The form sends through the server-only Brevo API; production requires the VPS contact service and a verified Brevo sender.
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
config/site.ts            Firm details, analytics and contact endpoint
messages/{de,en,tr,ar}.json Localized navigation, UI, page, service and FAQ data
content/                  Zod schema and validated static message loader
lib/                      Shared className and motion helpers
deploy/                   Nginx and SSH/rsync deployment examples
docs/                     Launch and review checklist
public/                   Fonts, PDF placeholder, vCard and host config
scripts/                  Image optimization, export localization and generators
server/                   Server-only Brevo contact API
```

Next.js 16 App Router uses `output: "export"`, `trailingSlash: true`, `images.unoptimized`, route `generateStaticParams`, and static metadata. The pages are pre-rendered to `out/`; a separate minimal Node service handles only `/api/contact`, proxied by Nginx. The root `/` file is a noindex static meta-refresh page with a link/noscript fallback; Nginx separately handles the root redirect.

## Run locally

Requires Node.js 20.9+ and npm. Run both the static site and contact API together:

```sh
npm ci
```

Copy `.env.example` to `.env.local`. Keep `BREVO_API_KEY` server-only, set a sender address verified in Brevo, and use the local contact endpoint values shown in the example. `npm run dev` starts both the Next.js site and the contact API; `npm run contact:dev` remains available to run the API separately. Do not enable analytics until its consent and privacy details have been reviewed. The API key pasted into a chat should be rotated before production use.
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

The contact form uses React Hook Form + Zod, a hidden honeypot, a client-side 30-second convenience throttle, and server-side validation and in-memory rate limiting. It obtains a short-lived CSRF token in an `HttpOnly`, `SameSite=Strict` cookie and sends the matching token in its POST header. Production requires HTTPS and uses the `Secure` `__Host-` cookie; local development keeps HTTPS enforcement off. A minimal Node service sends the firm notification with Brevo transactional template 1 and the visitor acknowledgement with template 2, using a server-only API key. Both templates receive `firstName`, `lastName`, `fullName`, `email`, `phone`, `area`, `language`, `subject` and `message` parameters. Template IDs can be changed with `BREVO_RECEIVE_TEMPLATE_ID` and `BREVO_AUTO_REPLY_TEMPLATE_ID`. SMTP and MCP credentials are not used.

Do not request confidential files or sensitive case details through this form. Before use, counsel must review Brevo’s processor role, contract, access controls, actual data flows, retention, transfer basis and safeguards, plus professional confidentiality requirements under § 43a(2) BRAO, § 203 StGB and § 43e BRAO. The sender address must be verified in Brevo. The plain email fallback is not represented as encrypted.
## Hosting and deployment

The website pages remain static exports; the contact API runs as a separate Node service on the Linux VPS. Nginx serves the export and proxies only `/api/contact` to `127.0.0.1:4000`. Static hosts such as Cloudflare Pages or Netlify need a separate serverless/API implementation and cannot use this VPS service configuration as-is. Replace `example.de` and certificate paths in `deploy/nginx.conf` before installing it. Its `map` directives belong in Nginx’s `http {}` context.

### Ubuntu/Debian VPS with Nginx and Certbot

Install Nginx, Certbot and a supported Node.js runtime. Point both domain records to the VPS. Create the private environment file before first deployment:

```sh
scp deploy/contact-api.env.example deploy@example.de:/tmp/contact-api.env.example
ssh deploy@example.de 'sudo install -d -m 0750 /etc/kanzlei && sudo install -o root -g root -m 0600 /tmp/contact-api.env.example /etc/kanzlei/contact-api.env'
ssh -t deploy@example.de 'sudoedit /etc/kanzlei/contact-api.env'
```

Set a newly rotated Brevo API key and a sender address already verified in Brevo. Keep this file out of the repository and restrict deploy-account sudo to the systemd operations required by `deploy/deploy.sh`. Initially install only the HTTP challenge server from `deploy/nginx.conf`, issue the certificate, then enable the HTTPS blocks and reload Nginx.

`deploy/deploy.sh` runs `npm ci`, lint, typecheck and build, uploads `out/` and the contact server to a timestamped release, atomically switches `current`, installs/reloads the systemd unit and checks its health. Set `SERVER=deploy@example.de`; the deployment account needs SSH/rsync access and permission to install the service unit, reload/restart it, and enable it. Retain the five newest releases for rollback. Nginx enables gzip; Brotli directives should only be enabled if the selected Nginx package has the module installed.
## Required review before launch

- Confirm the domain and www/apex policy; set `NEXT_PUBLIC_SITE_URL` before export.
- Replace `[Hosting-Anbieter: noch zu ergÃ¤nzen]`, `[Speicherdauer: noch zu ergÃ¤nzen]`, transfer-guarantee and other bracketed placeholders using verified operational details; update privacy text for the actual host, email, consent and analytics configuration.
- Confirm Brevo sender verification and counsel approval of its confidentiality, processor, transfer and retention details before production use.
- Keep `analytics.enabled` false until GA4, consent, privacy text and the configured measurement ID are lawyer-approved. With the flag false, both consent UI and analytics scripts are omitted.
- Replace the PDF placeholder with the approved power of attorney. Confirm font licensing if a specific display font is desired.
- Lawyer review all German service, FAQ, privacy and legal copy and all convenience translations. Verify the supplied DDG, professional rules, bar association, insurance and dispute-resolution disclosures.
- Content review notes: â€œErtreilungâ€ â†’ â€œErteilungâ€; â€œMieterechtâ€ â†’ â€œMietrechtâ€; â€œTennancy Lawâ€ â†’ â€œTenancy Lawâ€; â€œCoockie Einstellungenâ€ â†’ â€œCookie-Einstellungenâ€. Source text says â€œUnser Teamâ€ while identifying one lawyer; confirm that wording. Substantiate or revise â€œumfangreiche Erfahrungâ€ before publication.
- Register the verified sitemap in Google Search Console and Bing Webmaster Tools; verify Google Business Profile, anwalt.de and local directories without adding unverified ratings, opening hours or service-area claims.
- Verify at 360 px through 4K, keyboard access, reduced motion, mobile menu, Arabic RTL, consent reject/withdraw, and the form's error/success/fallback states. Run Lighthouse after deployment.

## Static-export limits

Static export emits the website pages only. It cannot hold secrets or receive form submissions itself. The VPS contact service validates requests, applies a basic in-memory rate limit, and calls Brevo; the Nginx proxy and systemd unit must be deployed and running for submissions to work. A multi-instance or serverless deployment needs a shared rate limiter and a corresponding server-side endpoint.
