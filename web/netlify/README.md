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
4. Add the two values in Netlify's Production environment. Use these scopes
   where available. The edge function needs the secret at runtime.

| Name                   | Scope     | Purpose                        |
| ---------------------- | --------- | ------------------------------ |
| `TURNSTILE_SITE_KEY`   | Builds    | Public widget identifier       |
| `TURNSTILE_SECRET_KEY` | Functions | Secret for server verification |
| `RESEND_API_KEY`       | Functions | Existing sending-only secret   |

Never paste a secret into a public key field, source code, chat or logs.
Keep secrets out of previews. The live build needs a valid site key. Missing
or incorrect secrets block submission. Check Cloudflare, Netlify and email
provider access with the practitioner before release.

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
- Set the public `TURNSTILE_SITE_KEY` in your shell for the launch check.
  Run `npm run check:launch` in `web`. This uses the real approvals and
  rehearses the release without overwriting `web/out`.
- In Netlify, set **Production** variables together before the release deploy:
  `SITE_RELEASE=public` for Builds and `CONTACT_MODE=live` for Builds and
  Functions. Keep `RESEND_API_KEY` available to Functions. Leave branch and
  deploy previews off. No changes to the local .env are needed.
- Check the deploy log for the rate limit rule, both edge functions and the
  inquiry-alert function. Verify the widget and `fairanchor-live` registration,
  delivery with fictional data, and the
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
