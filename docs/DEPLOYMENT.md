# Static deployment (Nginx + Certbot)

This project uses Next.js App Router with `output: "export"`; production serves files from `out/` and does not run a Next.js server. Keep the canonical host synchronized between `NEXT_PUBLIC_SITE_URL`, the Nginx server names, certificate names, and the values in `config/site.ts`. The source currently carries an unverified example domain; do not issue a certificate until the client confirms the real domain.

## Build

```sh
npm ci
npm run lint
npm run typecheck
npm run build
node scripts/audit-export.mjs
```

The build optimizes any source images, runs `next build`, then localizes exported `<html lang>`/`dir` attributes. `out/` contains the static locale directories, assets, `404.html`, `sitemap.xml`, and `robots.txt`.

## Nginx and HTTPS

Use an EU/German VPS and point both apex and `www` DNS records to it. The supplied [Nginx configuration](../deploy/nginx.conf) contains a language map that must be included at Nginx `http {}` scope. Before installing, replace every example hostname and certificate path with the client-confirmed values. Begin with its HTTP challenge/redirect server only:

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

After issuance, enable the HTTPS apex and `www` redirect servers from the supplied config, set the root to `/var/www/kanzlei/current`, and reload:

```sh
sudo nginx -t
sudo systemctl reload nginx
```

Nginx handles HTTPS, redirects, CSP/security headers, gzip, immutable `/_next/static/` caching, and custom 404 responses. Optional Brotli directives are commented out; enable them only when the Nginx build includes `ngx_brotli`. Validate CSP against the final EmailJS origins and only the post-consent GA4 script/network requirements.

## Upload

Set `SERVER` to the deployment SSH target and run the existing release script:

```sh
SERVER=deploy@example.de bash deploy/deploy.sh
```

It builds and uploads `out/` to a timestamped release, switches the `current` symlink, and keeps five releases for rollback. Confirm the deployment user has SSH and directory permissions first.

## Static-host alternative

For Cloudflare Pages or Netlify, publish `out/`. Configure the build command as `npm ci && npm run lint && npm run typecheck && npm run build`; configure the host's redirect/header files and TLS to reproduce the Nginx behavior. Verify the root locale redirect, trailing-slash routes, security headers, CSP, and cache policy on the deployed host.
