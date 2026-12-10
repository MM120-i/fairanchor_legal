> Deferred: this API is disconnected from the static website as of December 8,
> 2026. Do not deploy it for the current release. Setup below is historical
> local test work only; API checks are available through the manual workflow.

# FairAnchor API — Phase 1 delivery foundation

**Local development, predefined fictional inquiries, mock delivery only.**
The website now includes a preliminary form connected to this API in fictional
test mode. This is not live intake, a client inbox, or a Clio integration. There
are no paid services, email sends, uploads or payments.

## What happens

1. A developer submits a fixture selection with a stable UUID submission key.
2. A transaction saves the fictional inquiry and its queued delivery state.
3. Only after commit does the API acknowledge receipt. Storage failure gives 503.
4. A separate worker claims the inquiry and sends it to a mock connector.
5. Confirmed non-acceptance retries after 30 and 120 seconds: three attempts total.
6. Ambiguous timeouts pause delivery. Reconciliation checks the mock receipt
   registry. Found means delivered; otherwise it stays held for manual review.

The mock registry survives restarts and commits independently of delivery status.
This simulates 'remote saved it, response lost'. It does NOT establish that Clio
supports our idempotency/reconciliation contract. Expired worker leases also go
on hold rather than being resent blindly.

## Setup (PowerShell, from the project root)

Python 3.12+ and uv are required. A local Python runtime was installed under the
ignored `.cache/python/` folder on this machine. Elsewhere use an installed Python
3.12 and `uv sync --locked --python 3.12`.

```powershell
cd api
uv sync --locked --python ..\.cache\python\cpython-3.12.13-windows-x86_64-none\python.exe

# Generate a private token for this shell; do not commit it.
$env:DEV_API_TOKEN = (& .\.venv\Scripts\python.exe -c "import secrets; print(secrets.token_urlsafe(32))")
$env:APP_ENV = 'development'
$env:PRACTICE_CONNECTOR = 'mock'

.\.venv\Scripts\python.exe -m fairanchor.cli init
.\.venv\Scripts\python.exe -m fairanchor.cli demo --scenario timeout_after_save
```

Use the returned reference in these commands:

```powershell
.\.venv\Scripts\python.exe -m fairanchor.cli worker
.\.venv\Scripts\python.exe -m fairanchor.cli status YOUR-REFERENCE-UUID
.\.venv\Scripts\python.exe -m fairanchor.cli alerts
.\.venv\Scripts\python.exe -m fairanchor.cli reconcile YOUR-REFERENCE-UUID
.\.venv\Scripts\python.exe -m fairanchor.cli verify-restore
```

Expected: queued → needs_reconciliation → delivered, with one mock lead.
Scenarios: success, retry_then_success, unavailable, rejected, timeout_after_save,
timeout_before_save. Worker handles at most 20 due records, then exits. Run it again
when a retry is due; no background scheduler is installed. Use `demo --key SAME-UUID`
to demonstrate duplicate suppression within the seven-day retention window.

## Local API

Run `python -m fairanchor.cli serve` using the virtual-environment Python. It binds
to 127.0.0.1:8001, disables access logs and forwarded-IP trust. Do not expose it via
a tunnel or reverse proxy. There is no hosted preview or deployment in this step.

POST /api/dev/inquiries requires:

- Authorization: Bearer <DEV_API_TOKEN> (operator/server secret only).
- Idempotency-Key: <UUID>, reused for retries of the same submission.
- JSON: {"fixture_id":"traffic-demo","scenario":"success"}

202 returns reference, receipt_status=saved and delivery_status. This confirms
local durable receipt, NOT Clio delivery or acceptance as a client. Identical
replays return the same reference; changed requests with the same key return 409.
503 means receipt is unconfirmed: retry using the same key. 422 never echoes input.
Requests above 2 KiB return 413. A database-backed global limit allows 20 requests
per minute. That is for this single-operator harness, not public anti-spam protection.
No contact or free-text fields are accepted. Extra fields are rejected.

## Storage, access and maintenance

Local default: SQLite at .data/inquiries.sqlite3, fictional fixtures only.
SQLAlchemy also accepts DATABASE_URL=postgresql+psycopg://... for development.
CI tests both SQLite and PostgreSQL. Docker was stopped locally, so local evidence
is SQLite only. The intended live database remains PostgreSQL.

`init` explicitly creates a development schema; it does not migrate an existing
schema. Add versioned migrations before real data. Never use a production database.
The local operator has OS/database access. API calls require the private token;
CLI output includes references and status codes, not inquiry bodies. There is no
client-list endpoint or inbox. SQLite is not encrypted: never store real data here.

`alerts` shows durable operational events; worker output includes an attention
count. No external notifications are sent. Live monitoring, notification delivery
and acknowledgement still need implementation before launch.

Run `python -m fairanchor.cli purge` daily during development. It removes fictional
inquiries older than seven days, related mock receipts and alerts, and old rate
buckets. Active sends remain until lease recovery. This is an explicit command,
not an installed schedule. Deduplication ends when the fixture is purged. Do not
replay purged keys. Real client retention needs a separate approved policy.

Stop the API and worker before `verify-restore`. It creates a temporary SQLite
backup, restores it, compares contents and checks integrity. It closes and removes
temporary files. This proves local fixture recovery, not encrypted off-site or
PostgreSQL production recovery.

## Tests

```powershell
.\.venv\Scripts\python.exe -m ruff check .
.\.venv\Scripts\python.exe -m ruff format --check .
.\.venv\Scripts\python.exe -m pytest -q
```

uv.lock pins Python dependencies. npm still manages the frontend. PostgreSQL tests
use unique temporary schemas, deleting only those schemas on completion. Test
accounts need schema-creation permission; never use production credentials.

## Still blocked before launch

Approved real fields, privacy/retention/access policy and content; public form and
Next.js server-side bridge; anti-spam verification; user-facing failure/retry tests;
Canadian Clio test account, entitlement, OAuth scopes, mapping, tasks, webhook and
reconciliation proof; live connector or explicitly authorized minimal inbox;
protected hosting, notifications, PostgreSQL migrations and encrypted restore proof.

The API refuses production mode and any non-mock connector. Website production
blocking and noindex remain. Noindex alone is not access protection. Dated Clio
findings and the detailed release checklist are in the ignored docs folder.


## Website form added December 6, 2026

POST /api/intake accepts first_name=Fictional, last_name=Example,
email=fictional@example.invalid, city (1–80 characters), one of the eight approved
route identifiers as matter_type, message (10–500 characters), consent=true and
website="" (honeypot). Any other identity or extra field is rejected. Do not put
real client details in the free-text test fields. No secrets reach the browser.

The Next.js POST /api/inquiry bridge validates origin, body size and UUID, checks
the honeypot and optionally verifies Turnstile on the server when both deployment
keys are configured. Without keys it operates only on local development origins.
All Vercel environments are blocked from collection for now. Optional Turnstile
verification is implemented but has not been exercised with a real widget account.
Public abuse controls and access protection still require live deployment validation.

The browser freezes a pending payload and keeps its submission key for retries.
A reload does not preserve that payload/key; do not reload an uncertain submission.
Successful receipt means queued locally, never delivered to Clio. A background
worker/scheduler and operator notification service remain launch requirements.
