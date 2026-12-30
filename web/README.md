# FairAnchor static website

Next.js App Router, React, TypeScript and Tailwind. Static export is enabled;
there is no live Next.js API route, Python dependency at runtime or database.

Use Node.js 24 with npm:

```powershell
npm ci
npm run dev
npm run build
```

## Review and launch

The production branch serves the real domain even during review. Every preview
page includes **Draft — under review, not yet open for inquiries** in the
shared header, translated when Bengali is selected. This works in static HTML
without a paid access feature. The banner and crawler restrictions leave the
pages, phone and WhatsApp links readable by anyone with the URL.
The business email stays hidden until business details and inbox delivery are
verified. Follow the [inbox checklist](netlify/README.md#before-public-launch)
before recording `email_verified`. The form and its data handling disclosures
use the same mode. Hosted previews hide both.
If a review must be confidential, restrict access separately before sharing.

1. During review keep `SITE_RELEASE=preview` and `CONTACT_MODE=off`. Branch
   and deploy previews use these settings in `netlify.toml`. Hosted drafts hide
   even the fictional test form. Run `npm run build:netlify`, then
   `python ../scripts/check_deployment.py` and `npm run check:seo`.
2. Rehearse locally with `npm run check:release`. After a preview deploy, run
   `python ../scripts/check_hosted.py preview` to check both domains anonymously.
3. Only after actual sign-off, record each approval and set `content_status`
   to `approved` in `config/site.json`. A draft blocks a public build even
   if all approval flags are true. Follow the [Netlify checklist](netlify/README.md)
   for provider settings and run `npm run check:launch` with the real site key.
4. After those checks pass, use `SITE_RELEASE=public` and `CONTACT_MODE=live`
   together in Netlify Production only. Redeploy, run
   `python ../scripts/check_hosted.py public` and verify the real inbox using
   an authorized fictional inquiry. The public build must have no draft banner.

## Test email locally

Stop any running Next.js dev server first. Put your sending-only Resend key in
the ignored repository-root `.env` as `RESEND_API_KEY` (the local runner also
accepts `RESEND_API`). Keep the key out of Git and public variables.

From `web`, run `npm run dev:email` and open http://127.0.0.1:3000/contact/.
Use fictional details and an email ending in `@example.com`. Each successful
submission sends a real test email to `info@fairanchor.ca`. The local server
shares the validation and email template with production but bypasses Netlify
Forms, spam screening, receipt storage and event delivery. Confirm delivery
in the inbox. Restart after changes to the key or server scripts. Use Ctrl+C
and switch back to `npm run dev` for ordinary development without sending.

`npm run build` exports the site to `out/` and checks for leftover intake code.
`npm run preview` serves this folder locally using Python's standard HTTP server
on port 3000. It is a local inspection tool, not production hosting.

Checks: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`.

## Accessibility and browser checks

From `web`, after `npm ci`, install the Playwright browsers once per Playwright
version. On Linux, run `npx playwright install-deps` first.

```sh
npx playwright install --only-shell chromium
npx playwright install firefox webkit
npm run build:netlify
python ../scripts/test_website.py
```

The Python wrapper starts a local server on port 3100 with the exported
security headers. Append `--project=webkit` to run one engine or
`--project=chromium axe.spec.ts` to run the accessibility scans alone.
CI repeats the browser tests with a fictional contact form and simulated
provider responses. Failure screenshots and diagnostics are saved for seven days.

Chromium runs axe checks for WCAG A and AA rules through 2.2 on English
desktop and Bengali mobile pages. All three engines exercise keyboard use,
reduced motion, reflow and language switching. Automated checks cover only
part of accessibility. Before launch, try a keyboard and a screen reader,
zoom to 200% and 400%, and check Safari on an iPhone and Chrome on Android.
Confirm the form errors are announced and each summary link focuses its field.

## Launch readiness and deployment checks

Use Node 24, Python 3.12 and Playwright Chromium. From `web`, run
`npm run check:release` for a local rehearsal. It builds a temporary copy with
simulated approvals and checks Netlify settings, redirects, indexing, assets
and form registration. Chromium submits fictional English and Bengali
inquiries to the local handler. The test intercepts Turnstile, storage, Forms
and Resend and checks the resulting email. It needs no accounts or credentials.

On pushes and pull requests to main, CI checks the form-free preview and runs
this rehearsal. It leaves the real approval flags and deployment untouched.
Use [the Netlify launch checklist](netlify/README.md) and `npm run check:launch`
for the actual sign-off check before release.

### Optional measurement and response times

Leave `ga4_measurement_id` and `search_console_verification` empty until approved.
Only a public build with privacy approval can use either field. Use a web
stream measurement ID and the verification meta tag's content value, never
credentials or pasted HTML. The privacy notice changes independently for each.
Confirm consent requirements, cookie handling, retention and English and
Bengali disclosure wording before enabling GA4. Disable enhanced measurement
(including automatic history and form events) in the web stream before use.
The app queues explicit canonical page views. Check for duplicate events and
unexpected data with fictional inputs before launch.

Set `response_time` only after the practice approves the wording. Supply
`response_time_bn` for Bengali. Blank English hides the line in both languages.
`npm run check:release` uses temporary examples and intercepts provider requests.
It does not verify a real Google property.

After Netlify finishes, open **Actions → Check deployed FairAnchor website →
Run workflow**. Select `preview` during review or `public` after launch.
The equivalent local command is `python ../scripts/check_hosted.py preview`
or `python ../scripts/check_hosted.py public`. The check prints each HTTP and HTTPS
GET status and Location without following redirects. Both modes require
301 redirects for the apex and the default Netlify host, directory URLs
with trailing slashes, and real English and Bengali 404 responses. An HTTP
request can first upgrade to HTTPS on the same host before the canonical
redirect. Keep Pretty URLs enabled in Netlify. The generated `_redirects`
file handles hostnames before the two 404 fallbacks in `netlify.toml`.
Private sites can block the check. Keep access controls in place and check
those pages while signed in. A passing hosted check still requires an
authorized fictional delivery test to verify the real inbox.

## Performance checks

From `web`, run `npm run check:performance` with Node 24, Python 3.12 and
Chrome installed. Set `CHROME_PATH` if Chrome is outside its usual location.
The command builds a temporary copy with simulated approvals, verifies the
export and runs Lighthouse on loopback. It never deploys, submits an inquiry
or changes the real approval flags. Allow a few minutes for 24 audits.

CI checks Home, About, Services and Contact on mobile and desktop. Each
page and device must meet these limits using the median of three runs.

| Measurement | Limit |
| --- | --- |
| Lighthouse performance | At least 90 |
| Largest Contentful Paint | 2,500 ms |
| Cumulative Layout Shift | 0.10 |
| Total Blocking Time | 200 ms |
| Compressed initial transfer, including response headers | 600 KiB |

Review the HTML reports in `.cache/lighthouse/` or the GitHub Actions
`lighthouse` artifact. CI retains reports for seven days. These are lab
measurements of the static export with gzip and the generated CSP. Actual
hosting, cache hits, real-user interactions and field INP need separate
verification after launch.

The portrait uses 384 px and 736 px WebP variants with the original JPEG as
fallback. The 416 px logo is for display. Keep the full logo for social cards.
The small Bengali label font is a weight-500 subset of the installed Noto
Sans Bengali font made with FontTools. The full font remains available for
translated content and missing glyphs. Its licence is in
`public/noto-sans-bengali-license.txt`.

Business details live in `config/site.json`. Builds default to an unindexed
preview. Restrict access in Netlify if the draft must remain private.

## English and Bengali navigation

The static export uses the original English URLs and a matching set under
`/bengali/`. The existing Bengali overview serves as the Bengali landing page.
This keeps existing links working and makes Bengali pages readable by crawlers
and visitors without JavaScript. For example, `/fees/` pairs with
`/bengali/fees/`. A shared list in `src/lib/navigation.ts` drives both menus.

The URL determines the language on every visit, including reloads and shared
links. There is no language cookie or local storage preference. The previous
`fairanchor.language` key is ignored. Switching languages with JavaScript
retains open questions and unsent form fields in memory on the same page.
Visiting another page or reloading discards that state.

When adding pages, update `sitePaths` and the Bengali page registry in
`src/app/bengali/[...path]/page.tsx`. Services come from the catalogue.
Use reviewed dictionary entries for metadata. The public sitemap lists both
versions. Each HTML page has a self-canonical and reciprocal `en`, `bn` and
`x-default` links, with English as the default. Preview stays unindexed.
Run `npm run check:release` to verify exported URLs, titles, language tags,
metadata, map fallback and links under simulated approvals.

Each traffic entry has a `review` block in `src/lib/service-catalog.ts`.
Keep `statute_section` and `last_reviewed` empty until the practitioner
confirms the source, section and actual review date (YYYY-MM-DD). The official
source remains visible when those fields are blank.
