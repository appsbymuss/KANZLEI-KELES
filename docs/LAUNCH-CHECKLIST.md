# Launch checklist

## Build and export verified in this workspace

- `npm run build` and `npm run typecheck` pass. `npm run lint` still reports 18 errors in existing unrelated UI files; the changed contact form and server pass targeted ESLint.
- The export contains 16 HTML files for each of `de`, `en`, `tr`, and `ar`; Arabic documents use `lang="ar"` and `dir="rtl"`.
- `node scripts/audit-export.mjs` reports 64 locale pages, 64 canonicals, 64 sitemap URLs, unique titles and descriptions, and no missing internal links/anchors or broken JSON-LD. The root meta refresh is present only in `out/index.html`.
- The static export contains no Brevo API key or GA4 measurement ID. The form calls the server contact API; live delivery requires the VPS service, environment file, verified sender and Nginx proxy.

## Required before publication

- Confirm canonical domain, www/apex preference, actual hosting provider/address and server-log retention. Set `NEXT_PUBLIC_SITE_URL` before build and replace all square-bracket placeholders in all four privacy notices.
- Confirm Brevo data flows, processor terms, access, retention, transfer basis and safeguards with the lawyer. The VPS API has basic in-memory rate limiting; consider shared protection if deployed across multiple instances.
- Keep analytics disabled until the lawyer approves the actual GA4 property, consent handling, privacy disclosure, transfer basis and retention. Verify reject/accept/withdraw behavior and no pre-consent Google requests in browser network tools.
- Replace the explicitly marked PDF placeholder with the approved power-of-attorney form. No lawyer portrait, coordinates, opening hours, reviews, ratings or case results were provided; do not invent them.
- Have the lawyer review all German legal and professional copy and the EN/TR/AR convenience translations. German legal versions are binding. Verify the exact supplied Impressum and the privacy notice against real hosting, contact, consent and analytics configuration.
- Recheck source editorial points: “Ertreilung” → “Erteilung”; “Mieterecht” → “Mietrecht”; “Tennancy Law” → “Tenancy Law”; “Coockie Einstellungen” → “Cookie-Einstellungen”. Confirm the “Unser Team” / single identified lawyer wording and substantiate or revise “umfangreiche Erfahrung”.
- Verify Nginx/CSP with the final host and service domains. Replace `example.de`, issue/renew TLS with Certbot, confirm HTTP→HTTPS, www→apex, root locale redirect, security headers, compression and immutable asset caching.
- Set SSH `SERVER` and permissions, then deploy via `deploy/deploy.sh`. Check the live sitemap in Google Search Console and Bing Webmaster Tools; verify Google Business Profile, anwalt.de and local directories using confirmed details only.
- After deployment, inspect 360 px through desktop widths, keyboard focus, mobile menu, reduced motion, RTL layout, contact form success/error states, custom 404, and run Lighthouse on home, service, contact and legal pages.
