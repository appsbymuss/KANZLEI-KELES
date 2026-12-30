# Static site and contact API deployment (Nginx + Certbot)

The website remains a Next.js `output: "export"` static build. A small separate Node service provides the Brevo-backed `/api/contact` endpoint; Nginx serves static files and proxies that endpoint to `127.0.0.1:4000`. Keep the canonical host synchronized with `NEXT_PUBLIC_SITE_URL`, Nginx and the TLS certificate names.

## Local development

Copy `.env.example` to `.env.local`, set `BREVO_API_KEY` to a server-only Brevo API key and set `BREVO_SENDER_EMAIL` to a verified Brevo sender. `npm run dev` starts the website and local contact API together; `npm run contact:dev` can still be used separately. Do not use `NEXT_PUBLIC_` for secrets.

## VPS setup

Use an Ubuntu/Debian VPS with Nginx, Certbot, Node.js 20.9+ and npm. Replace example hostnames/certificate paths in [nginx.conf](../deploy/nginx.conf). The Nginx configuration has a language map and must be included at `http {}` scope. Install the API environment file before the first deploy:

```sh
scp deploy/contact-api.env.example deploy@example.de:/tmp/contact-api.env.example
ssh deploy@example.de 'sudo install -d -m 0750 /etc/kanzlei && sudo install -o root -g root -m 0600 /tmp/contact-api.env.example /etc/kanzlei/contact-api.env'
ssh -t deploy@example.de 'sudoedit /etc/kanzlei/contact-api.env'
```

Set a newly rotated `BREVO_API_KEY`, a sender email verified in Brevo, and the sender name. The defaults use transactional template 1 for the firm notification and template 2 for the visitor acknowledgement; change `BREVO_RECEIVE_TEMPLATE_ID` or `BREVO_AUTO_REPLY_TEMPLATE_ID` if your Brevo template IDs differ. Both templates must be active and use the parameters `firstName`, `lastName`, `fullName`, `email`, `phone`, `area`, `language`, `subject` and `message`. Keep `CONTACT_REQUIRE_HTTPS=true` in production; Nginx forwards `X-Forwarded-Proto: https` to the loopback-only service. The form obtains an `HttpOnly`, `Secure`, `SameSite=Strict` CSRF cookie over HTTPS before submitting. Do not commit or upload this env file. Confirm deploy-account permissions allow installing `/etc/systemd/system/kanzlei-contact-api.service`, running `systemctl daemon-reload` and enabling/restarting that service.

Follow the existing Nginx/Certbot steps in the repository README. The API listens only on loopback, and Nginx proxies `/api/contact` with the original host and forwarding headers. The service unit runs as `www-data` with filesystem protections enabled.

## Deploy

```sh
SERVER=deploy@example.de bash deploy/deploy.sh
```

The script runs `npm ci`, lint, typecheck and build, uploads `out/` and `server/contact.mjs`, switches the release symlink, installs/starts the systemd service and checks `/health`. The deploy account needs SSH/rsync plus the narrowly scoped `sudo` operations described above. Keep five releases for rollback.

Static hosts such as Cloudflare Pages/Netlify can still publish the pages, but need their own serverless contact endpoint; publishing `out/` alone does not enable form submissions.
