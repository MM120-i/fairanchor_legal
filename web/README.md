# FairAnchor static website

Next.js App Router, React, TypeScript and Tailwind. Static export is enabled;
there is no live Next.js API route, Python dependency at runtime or database.

Use Node.js 24 with npm:

```powershell
npm ci
npm run dev
npm run build
```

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
Browser checks run through `python ../scripts/test_website.py` after a build.
`npm run test:e2e` alone expects that static test server already on port 3100.

Business details live in `config/site.json`. Builds default to an unindexed
preview. See the [root README](../README.md) for the public-build gate, email
contact behavior, hosting requirements and deferred API work.
