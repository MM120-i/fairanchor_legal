# FairAnchor static website

Next.js App Router, React, TypeScript and Tailwind. Static export is enabled;
there is no live Next.js API route, Python dependency at runtime or database.

Use Node.js 24 with npm:

```powershell
npm ci
npm run dev
npm run build
```

`npm run build` exports the site to `out/` and checks for leftover intake code.
`npm run preview` serves this folder locally using Python's standard HTTP server
on port 3000. It is a local inspection tool, not production hosting.

Checks: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`.
Browser checks run through `python ../scripts/test_website.py` after a build.
`npm run test:e2e` alone expects that static test server already on port 3100.

Business details live in `../config/site.json`. Builds default to an unindexed
preview. See the [root README](../README.md) for the public-build gate, email
contact behavior, hosting requirements and deferred API work.
