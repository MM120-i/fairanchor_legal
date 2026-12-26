# FairAnchor static website

Next.js App Router, React, TypeScript and Tailwind. Static export is enabled;
there is no live Next.js API route, Python dependency at runtime or database.

Use Node.js 24 with npm:

```powershell
npm ci
npm run dev
npm run build
```

Before launch, visitors can call, text, email or use WhatsApp. Netlify builds
hide the sample form even if `CONTACT_MODE=test` is still set. Set it to `off`
in Netlify during review. The approved public build requires `CONTACT_MODE=live`.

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
preview. See the [root README](../README.md) for the public-build gate, email
contact behavior, hosting requirements and deferred API work.
