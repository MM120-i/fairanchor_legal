# FairAnchor Legal

Website and preliminary inquiry integration for FairAnchor Paralegal & Notary Services.

## Current release: Phase 1 development

The website has a design-system preview. The Python API now provides a local-only
fictional inquiry delivery harness with persistence, retries and reconciliation.
It does not accept real inquiries or connect to Clio. All business details remain
unverified. See `api/README.md` for setup, examples, tests and remaining launch gates.

Private planning documents are in `docs/`, which is deliberately ignored by Git.
Keep an encrypted copy of those documents in a business-owned backup location.

## Local checks

Requires Python 3.12 or newer. No third-party packages are needed yet.

```powershell
python scripts/check_foundation.py
python -m unittest discover -s tests -v
python scripts/verify_restore.py
```

To view the development placeholder:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory preview
```

Open http://127.0.0.1:8000. This is a local development preview, not public staging.

## Planned architecture

- `web/`: Next.js, React, TypeScript and Tailwind (Phase 1).
- `api/`: Python FastAPI intake bridge (Phase 1).
- PostgreSQL on Railway when persistent intake is needed; SQLAlchemy and Alembic.
- Vercel for the website; Railway for the API, with separate production and staging.
- A mock practice-system connector during development; Clio integration later.
- Business-owned accounts with delegated developer access and MFA.

Use one repository, feature branches, and pull requests into `main`. Preview
builds are staging; a separate long-lived staging branch is unnecessary.

## Configuration and deployment

`config/site.json` is the canonical public business configuration. Never put
secrets there. The future website and API must read this configuration rather
than duplicate business details. Copy `.env.example` to `.env` for local settings.

The production check deliberately fails until verification is complete:

```powershell
python scripts/check_foundation.py --production
```

The Phase 1 deployment command MUST run that check before building. A GitHub
workflow is included, but branch protection and deployment enforcement still
need to be configured in the account. No deployment is provisioned yet.

Do not publish placeholder fees, contact details, testimonials, credentials,
notary claims, or addresses. No real client data in tests or preview environments.

## GitHub CI

`Foundation checks` runs for pull requests into main, pushes to main, and manual
runs. Its `Foundation` job checks tracked file boundaries, Python syntax,
development configuration, production safeguard tests, and source restore.
It uses read-only repository permissions, a five-minute timeout, and cancels
obsolete runs. No credentials or paid integrations are needed.

Run `python scripts/check_repository.py` locally too. This checks tracked filenames,
not file contents: it does not replace secret scanning. Ignored files remain local.

After the workflow has run on GitHub, configure the main branch rules to require
`Foundation` before merging. The workflow alone does not enforce branch protection.
Production configuration is intentionally NOT required for ordinary development
CI; safeguard tests confirm it remains blocked. Deployment must run the actual
production gate later. Add frontend lint/type/build checks and API integration
tests when those implementations arrive in Phase 1.
