# API boundary

FastAPI implementation starts in Phase 1. No intake endpoint yet.

Future delivery flow: validate → persist inquiry securely → acknowledge receipt →
deliver through connector with retries and idempotency. A mock connector is the
development default. Delivery status and receipt status are separate.
