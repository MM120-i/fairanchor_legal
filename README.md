# FairAnchor website

A static informational website for the firm. Current scope changed December 8,
2026: service information, practitioner profile, useful FAQs and direct email
contact. A validated inquiry form is now available in development preview;
managed delivery is planned. Clio, booking and practice automation remain deferred.

The current site is a **draft**, with nine core pages and eight draft service
pages. Unknown details remain placeholders; nothing has been published.

## Run locally

Use Node.js 24 and npm. No API, database, Clio account or secrets are needed.

```powershell
cd web
npm ci
npm run dev
```

Open http://localhost:3000. On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

## Build and check

From `web/`:

```powershell
npm run lint
npm run format:check
npm run typecheck
npm test
npm run build
```

The build exports HTML, CSS and JavaScript into `web/out/`. Deploy **only this
folder** to a static host. A Node or Python application server is not required.

To inspect the exported files locally, with Python 3.12+ installed:

```powershell
npm run preview
```

For browser tests, install Chromium once with `npx playwright install chromium`,
then from the repository root run:

```powershell
python scripts/test_website.py
```

This starts a static server on port 3100, runs Playwright and stops the server.
It needs no Python packages or API environment. If your Windows Python launcher
is unavailable, the existing `api/.venv/Scripts/python.exe` can run this script;
installing the legacy API is not a requirement.

## Content and contact

- `config/site.json`: public business details and approval status; never secrets.
- `web/src/app/`: core page copy and layouts.
- `web/src/lib/services.ts`: draft service titles and descriptions.
- `web/src/app/services/[slug]/page.tsx`: shared service page template.

The form on /contact/ validates fictional entries locally; it does not send or
store inquiries. The button is labelled Check inquiry (preview). Managed delivery,
server-side validation and spam protection need account setup before activation.
The public export check blocks form publication until that work is complete.
See docs/CONTACT-FORM-SETUP.md for the activation checklist.

The email contact section uses a normal `mailto:` link once a valid business email and
business-details approval are supplied. It opens the visitor's email app; the
website does not send, receive or store messages. No fabricated email is linked.

Replace or remove every placeholder before launch. Fees, credentials, services,
portraits and notary wording need approval. A mailbox provider still handles email
and needs an appropriate privacy/retention decision.

## Preview and publication

Normal builds use preview mode: noindex metadata, blocked crawling, no advertised
sitemap URLs or business structured data. Noindex is not access control: keep
hosted previews behind the host's access protection.

A future public build requires:
1. Approved copy, business details, privacy notice and deployment decision.
2. A verified HTTPS origin and working business email in `config/site.json`.
3. `content_status: "approved"` and the four approval flags set to true.
4. `SITE_RELEASE=public` in the **public build environment only**, then
   `npm run build`. Preview environments must leave it unset or use `preview`.

The build checks this configuration and rejects known draft markers in exported
HTML. Automated checks cannot replace a practitioner review or prove that a
mailbox/domain belongs to the practice.

Public mode prepares page-specific canonical URLs, a sitemap, social metadata,
crawl access and LegalService JSON-LD from approved facts. Content is readable in
the initial HTML. Search ranking and AI citations are not guaranteed.
See the private scope plan for remaining launch work and official guidance.

Static hosts must handle HTTPS, directory index pages, a real 404 response using
`404.html`, preview protection and security headers. Next.js `headers()` does not
apply to exported files. Configure at the chosen host:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Content-Security-Policy: base-uri 'self'; object-src 'none'; frame-ancestors 'none'`

Review a fuller CSP with the actual host. Use HTTPS before adding host-level HSTS.
Do not add a SPA catch-all that turns missing pages into successful responses.

## CI and preserved work

`Static website checks` runs on PRs to main, main pushes and manual runs. It
checks repository boundaries/source restore, formatting, lint, TypeScript,
publication unit tests, static export and browser behavior. Require `Foundation`
and `Frontend` in GitHub branch rules. If old API matrix jobs are required checks,
remove those requirements when this scope change is merged.

`api/` preserves the earlier fictional integration for possible future work; it
is disconnected from the website and must not be deployed with it. API checks
are preserved in a separate manual `Deferred API checks` workflow. No Clio
activation or new automation is part of this release.

`preview/` is the historical Phase 0 placeholder, not the current website.
Private planning is in ignored `docs/`; `docs/STATIC-WEBSITE-PLAN.md` is the current
plan. Ignored documents are not protected by Git or isolated between branches.
