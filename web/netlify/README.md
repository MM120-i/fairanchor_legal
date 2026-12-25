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
   URL and needs no key. Keep `SITE_RELEASE` set to `preview` in TOML.
4. Check from a signed-out browser that the site is private. While signed in,
   test a service deep link, map, contact preview and missing URL. Check the
   response for noindex and Content-Security-Policy. Check the browser console
   for blocked resources, including any host-injected scripts.

## Test delivery privately

The old test page is retired. Remove NETLIFY_FORM_TEST and RESEND_TEST_ALERTS.
Leave SITE_RELEASE at preview. The production context is the main Netlify
deployment, even when private.

1. Enable [Netlify form detection](https://docs.netlify.com/manage/forms/setup/).
   Leave built-in submission emails and webhooks off to keep details out of alerts.
2. Check that info@fairanchor.ca receives mail. Verify notify.fairanchor.ca as a
   [Resend sending subdomain](https://resend.com/docs/dashboard/domains/introduction).
   Add the records Resend supplies at your DNS provider. Preserve your existing
   mailbox records. Create a sending-only key for that subdomain.
3. In Netlify's production environment set CONTACT_MODE to test for builds and
   functions, including edge functions. Set RESEND_API_KEY as a secret for
   functions only where scopes are available. Keep it out of Git, public
   variables, logs and chat. Restrict production deployments to trusted code.
4. Deploy the reviewed changes. Confirm fairanchor-test appears in Forms,
   inquiry-alert in Functions and contact and guard-forms in Edge Functions.
   Check that the deploy log accepts the rate limit rule.
5. On the signed-in primary site open /contact/. Check that the fictional
   fields are locked, choose a service, acknowledge the notice and click
   Send fictional test once. Check Forms including spam. Only verified
   submissions trigger the alert. Check Resend delivery and the inbox
   separately. Confirm the alert from alerts@notify.fairanchor.ca contains
   no inquiry details.
6. Delete test submissions and return CONTACT_MODE to off. Redeploy to
   restore local validation. Keep the project private.

## Before public launch

- Assign an authorized reviewer to check Forms regularly, including spam.
  Confirm your dad has the required access. Agree on data handling, retention
  and deletion. Review provider processing locations, Privacy and Terms.
- Only after a successful hosted test, approve delivery in web/config/site.json.
  Run npm run check:launch in web to identify blockers. The preview form
  stays flagged until a live build. Resolve placeholders, confirm the
  canonical HTTPS origin and obtain all approvals before publishing.
- At launch set SITE_RELEASE to public under context.production.environment
  in netlify.toml and CONTACT_MODE to live in Netlify for production only.
  Verify fairanchor-live registration and test receipt with fictional data
  on the canonical domain. Check alerts before promoting the site.

## Operations

Only /contact/submit/ accepts visitor POSTs. Review the guard before adding
other endpoints. The configured limit is five attempts per minute per IP and
domain. Netlify Forms stores submissions and screens spam. Netlify Blobs
stores random IDs and receipt states per deploy. A pending ID blocks repeat
forwarding after an uncertain result. New sessions or deploys can produce
separate submissions. Check Forms manually if receipt is unclear.

Forms is the inbox. Resend only sends a generic alert. Investigate failed alerts
in both dashboards without asking visitors to resubmit stored inquiries.
[Resend deduplicates retries](https://resend.com/docs/dashboard/emails/idempotency-keys)
using the same key for 24 hours.
