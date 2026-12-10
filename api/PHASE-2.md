> Superseded for the current release on December 8, 2026. Build a static
> informational website with email contact. Clio and automation are deferred.
> See docs/STATIC-WEBSITE-PLAN.md for the active scope. The material below is
> historical context, not a current launch requirement.

# Phase 2 — workflow preparation

Status: preparation only. Test mode remains enabled until Clio is ready.
No temporary client inbox, custom CRM, portal or real client data is authorized.

## Work packages

Complete these separately; preparation does not authorize activation.

1. **Preparation (current):** practitioner review sheet, account setup checklist,
   proposed mapping and acceptance criteria. No real connector or messages.
2. **Grow test integration:** after Canadian product test access is available,
   prove authentication, field mapping, lead creation and reconciliation using
   fictional data. Keep public collection disabled. Record evidence before
   implementing the connector against the verified contract.
3. **Practice configuration:** after practitioner approval, configure supported
   native review, qualified-only booking and approved reminders in the test
   account. Verify restrictions, cancellation and failure behavior.
4. **Manage and activation:** configure the approved native matter workflow,
   verify permissions and complete Phase 1 launch gates before real use.

Private working documents: `docs/PHASE-2-DECISIONS.md` (practitioner review)
and `docs/PHASE-2-CLIO-SETUP.md` (account setup and verification evidence).

This tracked blueprint travels with the Phase 2 branch. Business-specific decisions,
approvals and account notes belong in the ignored `docs/` folder, not here.

## Boundary between delivery and professional review

The current `Inquiry.state` describes technical delivery: queued, sending, retry
wait, delivered, failed, or held for reconciliation. It does not describe whether
someone is qualified, conflict-cleared, retained or entitled to book.

Do not add those professional states to the delivery worker. A successful API call
must never accept a client, clear a conflict or trigger a booking invitation.
Mock records are fictional and must never be migrated into a real practice account.

## Proposed workflow for the practitioner to approve

| Step | Responsible person | Required record | Permitted next step |
| --- | --- | --- | --- |
| Receive inquiry | Integration | Durable local receipt and confirmed downstream reference | Human review only |
| Review scope and capacity | Practitioner | Reviewed by/at, scope decision and next action | Conflict review or decline/referral |
| Review conflicts | Practitioner | Search record and explicit decision in the practice system | Qualification only after clearance |
| Qualify | Practitioner | Scope, conflict and capacity checks complete; explicit qualification | Offer consultation |
| Book consultation | Practitioner/client through approved booking tool | Valid qualification, chosen time and confirmed booking | Approved confirmation/reminder |
| Discuss engagement | Practitioner | Consultation outcome, proposed scope and fee terms | Retainer consideration |
| Open matter | Practitioner in practice system | Approved engagement and matter-opening checks | Matter workflow in Clio Manage |

The wording, exact sequence and evidence requirements remain a proposal until
approved. Silence, a failed sync or a missing review record means stop, not proceed.
Do not store conflict names/search results in marketing metadata or developer logs.

## Access boundaries

| Role | Intended access | Exclusions |
| --- | --- | --- |
| Practitioner/account owner | Client intake and matter records appropriate to the role | No shared credentials |
| Developer | Configuration, test environment, opaque delivery IDs and error codes | Client documents, conflict details, legal advice and billing records by default |
| Integration service | Minimum scopes needed for the approved connection | Administrative ownership and unrelated client data |
| Client | Approved booking/document channels for their own engagement | Internal review records or another client's information |

These are intended permissions, not implemented authentication. Verify effective
vendor permissions with denied-access tests before real use. Any exceptional
developer access needs an explicit purpose, authorization and an expiry/revocation plan.

## Clio activation sequence (deferred)

1. Obtain the business-owned Canadian account/test access and verify current plan
   entitlement and capabilities. The November 2026 documentation review is not
   account-level proof and must be refreshed before implementation.
2. Verify minimum OAuth scopes, region, refresh/revocation behavior and secret
   storage. Establish a clear distinction between Grow and Manage integrations.
3. Approve the real intake schema and field mapping. Do not migrate development
   fixtures into production. Use new fictional records only in the designated
   test account. Never send honeypot values, CAPTCHA tokens or internal retry
   state as client data.
4. Implement the real connector only after proving lead creation and reliable
   correlation/reconciliation behavior. The mock's deduplication contract must
   not be assumed to exist in Clio.
5. Test in the product test account using fictional data. Verify that a successful
   response refers to the expected record and that a timeout does not cause duplicates.
6. Enable approved real collection only after all remaining Phase 1 launch gates
   are satisfied. Do not open booking as part of enabling technical delivery.
7. Configure native booking/reminders after workflow approval. Configure native
   Manage retainers, documents, deadlines, billing and communication separately.

## Proposed field mapping to verify later

| Website concept | Proposed destination | Gate |
| --- | --- | --- |
| Name and email | Grow lead contact fields | Approve real schema and verify account mapping |
| City and short description | Approved lead message/custom fields | Minimize collected data; verify supported fields |
| Matter type | Account's configured matter type | Resolve verified account IDs, never guessed values |
| Submission reference | Supported correlation field or separate delivery metadata | Prove reliable lookup before retrying uncertain delivery |
| Source | Approved source mapping | No raw referrer/query strings or case details |

Do not implement this table as an API contract until checked against the current
API and test account. Consent records require a separately approved storage policy.

## Booking and reminder specification to settle before implementation

- Practitioner owns the qualification decision; unqualified/conflicted/declined
  inquiries cannot receive booking access. Re-check eligibility when booking.
- Decide consultation duration, fees, time zone, calendar ownership, buffers,
  cancellations, rescheduling, reminder timing and the operator handling failures.
- Draft messages need approval. Template variables are limited to the necessary
  name, local appointment time/time zone, approved contact and booking link.
- No charge details, court identifiers or legal positions in calendar titles or
  message subjects. No promotional content in service confirmations.
- A booking API failure must not display or send a successful confirmation.
  Rescheduling/cancellation must invalidate obsolete reminders.
- Prefer supported vendor-native facilities. Do not build a custom scheduling
  database or notification engine merely because the account is not ready.

## Handoff to Manage

Prepare vendor configuration checklists for scope/retainer approval, appropriate
identity checks, verified critical dates and their sources, secure document access,
communication ownership, billing permissions and closure. Legal suitability and
financial policy decisions belong to the practitioner. Do not implement trust
transactions, legal advice or autonomous matter acceptance in this website.

## Retention and outstanding records

No real outstanding inquiries exist in the authorized development flow. When real
collection is approved later, inventory only eligible records, reconcile uncertain
delivery, verify the destination reference and apply the approved retention policy.
Never delete a temporary copy merely because a request was attempted or timed out.
The existing seven-day fixture purge is a test-data policy, not a client retention policy.

## Activation acceptance tests (not implemented or passed yet)

- Wrong-region/expired/revoked credentials fail safely and alert the operator.
- A new eligible inquiry creates one intended lead; replays do not duplicate it.
- An ambiguous timeout is resolved before any resend or policy-driven deletion.
- An uncleared, unqualified or subsequently disqualified inquiry cannot book.
- Only an authorized practitioner can record professional review/qualification.
- Reschedule/cancellation prevents obsolete confirmations and reminders.
- Developer access to real client documents and review details is denied.
- Vendor event retries and out-of-order events do not advance professional states.
- Transfer and export preserve the approved records without leaking data into logs.

No runtime behavior changes in this preparation step. Implementation begins only
after the relevant account access and practitioner decisions are available.
