# Netlify review and launch

1. Follow the [review and launch steps](../README.md#review-and-launch).
   The draft banner works on anonymously accessible sites. If confidential
   review is needed, enable and verify access restrictions separately.
2. Commit and push the reviewed changes, including the root `netlify.toml`.
   Import the branch containing those files as the project's production branch.
   Netlify calls this the production context even for a private draft.
3. Check the base is `web`, command is `npm run build:netlify`, publish
   directory is `out` and functions directory is `netlify/functions`.
   Both paths are relative to the base. Leave `SITE_RELEASE` unset or set
   it to `preview`. Keep `www.fairanchor.ca` primary, HTTPS enforced and
   Pretty URLs enabled. Host-specific redirects apply even during review.
4. From a signed-out browser, verify the banner on the canonical host or
   confirm access is restricted. Verify the apex and `fairanchorr.netlify.app`
   return 301 with the same path on the canonical host. Test a service deep link, map, Contact and 404. Check the
   response for noindex and Content-Security-Policy. Check the browser console
   for blocked resources, including any host-injected scripts.

## Prepare delivery and spam protection

Leave `SITE_RELEASE=preview` and `CONTACT_MODE=off` in Netlify during review.
Hosted test submissions are disabled. Use the [local email instructions](../README.md)
for fictional data. The browser tests intercept submission and use a simulated
widget. No Cloudflare keys belong in GitHub or the repository.

1. Keep [Netlify form detection](https://docs.netlify.com/manage/forms/setup/)
   enabled. Leave built-in submission emails and webhooks off to avoid duplicates.
2. Keep the sending-only Resend key scoped to the verified sending subdomain
   `notify.fairanchor.ca`. Leave Zoho Mail's root MX records unchanged.
3. In [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/get-started/widget-management/dashboard/),
   create a Managed widget for `www.fairanchor.ca`. Leave pre-clearance off.
4. Add the following values in Netlify's Production environment. Use these scopes
   where available. The edge function needs the secret at runtime.

| Name                    | Scope     | Purpose                        |
| ----------------------- | --------- | ------------------------------ |
| `TURNSTILE_SITE_KEY`    | Builds    | Public widget identifier       |
| `TURNSTILE_SECRET_KEY`  | Functions | Secret for server verification |
| `RESEND_API_KEY`        | Functions | Existing sending-only secret   |
| `RESEND_WEBHOOK_SECRET` | Functions | Resend webhook signing secret  |

In Resend register `email.delivered` for the sending domain at
`https://www.fairanchor.ca/.netlify/functions/inquiry-delivery`. Use the signing
secret for this endpoint. A signed event for the practice inbox records a
delivery marker by inquiry ID. Success means the receiving server accepted
the message. A missing or delayed confirmation leaves delivery unconfirmed.

Never paste a secret into a public key field, source code, chat or logs.
Keep secrets out of previews. The live build needs a valid site key. Missing
or incorrect secrets block submission. Check Cloudflare, Netlify and email
provider access with the practitioner before release.

## Before public launch

- Confirm the weekday and weekend schedule with the practitioner. Review
  `hours`, `appointment_note` and optional `holiday_note` in `web/config/site.json`.
  Set `hours_confirmed` to true only after review. Reset it when the schedule changes.
- Confirm whether clients attend the listed address. Record a boolean for
  `receives_clients_in_person` before choosing a Google Business Profile type.
  Only true displays the street address, directions, map and address schema.
  Check the map pin and `address_bn` before enabling visits.
- Review `fees.hourly_cad` and the written flat-fee terms. Leave `hourly_coverage`,
  `minimum_charge` and `billing_increment` empty unless confirmed. Use plain
  text with units for those details and add Bengali translations of new fee
  and schedule text in `web/src/lib/bn.json`.

- Restore and verify practitioner access to `info@fairanchor.ca` in Zoho.
  Before public release, an authorized tester must run `npm run dev:email`
  from `web` and submit a fictional inquiry using `tester@example.com`.
  Open the real inbox and verify receipt, all fields and Reply-To without
  replying. This tests the form through Resend to Zoho and bypasses Netlify.
  Leave `email_verified` false until confirmed. Then record it as true in
  `web/config/site.json`. This alone does not approve hosted delivery.
- Before directing public traffic to the site, repeat the fictional end-to-end
  test on the controlled production deployment through Turnstile, Netlify Forms
  and Resend. Check for one inbox message and a confirmed delivery on screen.
  If either fails, stop rollout and investigate before retrying.
- Assign an authorized
  person to reconcile delivery failures and check spam in Forms. Review access,
  processing locations, retention and deletion for Netlify Forms, Resend and
  Zoho Mail, including backups and provider logs. Review Privacy and Terms.
- In `web`, run `npm run check:seo:public` to rehearse the public build with
  temporary approvals. This cannot publish or send email.
- Record actual approvals in `web/config/site.json` only after review. The
  practitioner must confirm the retention workflow, including who checks
  closed inquiries and deletes unnecessary copies. No automated deletion
  is configured. Set `content_status` to `approved` only after content sign-off.
- Confirm the practice phone, WhatsApp reply hours, messaging retention and
  accessibility feedback process. Keep printed contact instructions consistent
  with the first-message warning.
- After approval, enter `terms.effective_date` as YYYY-MM-DD and `terms.version`
  as text in `web/config/site.json`. Match the effective date to publication.
  The local rehearsal warns and uses temporary values if either field is blank.
  The real release check requires both.
- Leave `privacy_effective_date` and `privacy_last_updated` empty until the
  practitioner approves the policy. Review both translations and the live
  form disclosures in `web/src/app/privacy/page.tsx`, including its TODOs.
  Record both real dates as `YYYY-MM-DD` in the same change that sets
  `approvals.privacy` to true. This replaces the proposed notice on the next
  build, even in preview. Rehearsal dates are test data only.
- Set the public `TURNSTILE_SITE_KEY` in your shell for the launch check.
  Run `npm run check:launch` in `web`. This uses the real approvals and
  rehearses the release without overwriting `web/out`.
- In Netlify, set **Production** variables together before the release deploy:
  `SITE_RELEASE=public` for Builds and `CONTACT_MODE=live` for Builds and
  Functions. Keep `RESEND_API_KEY` available to Functions. Leave branch and
  deploy previews off. No changes to the local .env are needed.
- Check the deploy log for the rate limit rule, both edge functions and the
  `inquiry-alert` and `inquiry-delivery` functions. Verify the widget and `fairanchor-live` registration,
  delivery with fictional data, and the
  Reply-To address on the canonical domain. Check robots.txt and sitemap.xml.
  For rollback, restore the previous deploy and reset Production variables
  to `SITE_RELEASE=preview` and `CONTACT_MODE=off` before rebuilding.

## Operations

Only `/contact/submit/` accepts visitor form POSTs. The delivery endpoint
accepts signed Resend JSON events. Review the guard before adding
other endpoints. The configured limit is five attempts per minute per IP and
domain. Netlify Forms stores submissions and screens spam. Netlify Blobs
stores random IDs and receipt states per deploy. A pending ID blocks repeat
forwarding after an uncertain result. New sessions or deploys can produce
separate submissions. Check Forms manually if receipt is unclear.

The practice mailbox is the day-to-day inbox. Netlify Forms retains a copy.
Verified submissions trigger a plain-text email through Resend. A receipt
does not guarantee email delivery. Investigate missing emails in Forms
(including spam) and Resend before asking a visitor to resubmit.
[Resend deduplicates retries](https://resend.com/docs/dashboard/emails/idempotency-keys)
using the same key for 24 hours.
