# Xiomics Systems website

The Xiomics Systems website, built with Next.js 16, React 19 and Tailwind CSS 4 and exported as static HTML.

| Branch | Purpose |
| --- | --- |
| `main` | The current live site at https://www.xiomics.systems/ (GitHub Pages) |
| `next-production` | This Next.js site, built by Cloudflare Pages |

## Develop

Needs Node.js 22 and, for the browser checks, Google Chrome.

```bash
npm ci
npm run dev       # http://localhost:3000
npm run verify    # types, lint, relay tests and build
npm run start     # serve the build at http://127.0.0.1:3001
npm run qa        # browser checks; needs `npm run start` in another terminal
```

## Contact form

The form on `/contact/` posts to `/api/lead`, a Cloudflare Pages Function (`functions/api/lead.js`, with its logic in `relay/lead-relay.mjs`). It verifies Cloudflare Turnstile and relays the enquiry to a private backend. The page reports success only when the backend confirms that the enquiry was stored. Without configuration, it offers email and booking instead.

Settings live in Cloudflare Pages, never in this repository: `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `APPS_SCRIPT_URL`, `RELAY_SHARED_SECRET`, `ALLOWED_ORIGINS` and, optionally, `TURNSTILE_EXPECTED_HOSTNAMES`.

## Build settings

Build command `npm run build`, output directory `out`, Node version from `.node-version`. `public/_headers` sets the security headers, and `public/_routes.json` limits Functions to `/api/*`.

## Rights

Copyright Xiomics Systems LLC. The Inter and JetBrains Mono fonts are under the SIL Open Font License; see `public/fonts/` and `docs/FONT_PROVENANCE.md`.
