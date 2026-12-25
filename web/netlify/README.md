# Private Netlify preview

1. Check the team's default project visibility before importing the repository.
   Choose **Private** for the project and previews. Personal restricts private
   access to the team owner. Review with the practitioner by screen sharing.
2. Commit and push the reviewed changes, including the root `netlify.toml`.
   Import the branch containing those files as the project's production branch.
   Netlify calls this the production context even for a private draft.
3. Check the base is `web`, command is `npm run build:netlify`, publish
   directory is `out` and functions directory is `netlify/functions`.
   Both paths are relative to the base. The initial preview uses the Netlify
   URL and needs no key. Leave `SITE_RELEASE` unset or set it to `preview`.
4. Check from a signed-out browser that the site is private. While signed in,
   test a service deep link, map, contact preview and missing URL. Check the
   response for noindex and Content-Security-Policy. Check the browser console
   for blocked resources, including any host-injected scripts.

## Test delivery privately

The old test page is retired. Remove NETLIFY_FORM_TEST and RESEND_TEST_ALERTS.
Leave SITE_RELEASE at preview. The production context is the main Netlify
deployment, even when private.

The custom domain is already reachable. To avoid taking it offline, run this
test on a second, private Netlify project connected to the same trusted main
branch, using its own netlify.app address. Leave the public project's form
off. Alternatively, temporarily make the existing project private during
testing. Confirm a signed-out visitor cannot access the test site.

1. Enable [Netlify form detection](https://docs.netlify.com/manage/forms/setup/).
   Leave built-in submission emails and webhooks off to avoid duplicate copies.
2. Check that info@fairanchor.ca receives mail. Verify notify.fairanchor.ca as a
   [Resend sending subdomain](https://resend.com/docs/dashboard/domains/introduction).
   Add the records Resend supplies at your DNS provider. Preserve your existing
   mailbox records. Create a sending-only key for that subdomain.
   In Cloudflare the default Resend sending records normally use the names
   `send.notify` (MX and TXT) and `resend._domainkey.notify` (TXT). Use the
   exact values shown in Resend. Keep Zoho's root MX records. Receiving
   through Resend is unnecessary.
3. In Netlify's production environment set CONTACT_MODE to test for builds and
   functions, including edge functions. Set RESEND_API_KEY as a secret for
   functions only where scopes are available. Keep it out of Git, public
   variables, logs and chat. Restrict production deployments to trusted code.
4. Deploy the reviewed changes. Confirm fairanchor-test appears in Forms,
   inquiry-alert in Functions and contact and guard-forms in Edge Functions.
   Check that the deploy log accepts the rate limit rule.
5. Open /contact/ on the private test site. Enter fictional details using
   tester@example.com, choose a service and acknowledge the notice. Click
   Send fictional test once. All typed fields are transmitted. Test mode
   restricts the email domain but cannot detect real details in free text.
   Confirm the message from alerts@notify.fairanchor.ca arrives at
   info@fairanchor.ca with the name, email, service, topic and message.
   Check Reply addresses the fictional sender, then discard the draft.
6. Delete test submissions and return CONTACT_MODE to off. Redeploy to
   restore local validation before restoring any public access. If using a
   separate project, remove its key and revoke it in Resend after testing.

## Before public launch

- Confirm the practitioner can access the practice inbox. Assign an authorized
  person to reconcile delivery failures and check spam in Forms. Review access,
  processing locations, retention and deletion for Netlify Forms, Resend and
  Zoho Mail, including backups and provider logs. Review Privacy and Terms.
- In `web`, run `npm run check:seo:public` to rehearse the public build with
  temporary approvals. This cannot publish or send email.
- Record actual approvals in `web/config/site.json` only after review. The
  practitioner must confirm the retention workflow, including who checks
  closed inquiries and deletes unnecessary copies. No automated deletion
  is configured. Set `content_status` to `approved` only after content sign-off.
- Run `npm run check:launch` in `web`. This uses the real approvals and
  rehearses the release without overwriting `web/out`.
- In Netlify, set **Production** variables together before the release deploy:
  `SITE_RELEASE=public` for Builds and `CONTACT_MODE=live` for Builds and
  Functions. Keep `RESEND_API_KEY` available to Functions. Leave branch and
  deploy previews off. No changes to the local .env are needed.
- Verify `fairanchor-live` registration, delivery with fictional data, and the
  Reply-To address on the canonical domain. Check robots.txt and sitemap.xml.
  For rollback, restore the previous deploy and reset Production variables
  to `SITE_RELEASE=preview` and `CONTACT_MODE=off` before rebuilding.

## Operations

Only /contact/submit/ accepts visitor POSTs. Review the guard before adding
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
