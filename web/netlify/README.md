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

## Optional fictional delivery test

Check access first. The build knows the deploy context but cannot check
dashboard visibility. The test registers a real Netlify form.

1. Enable [form detection](https://docs.netlify.com/manage/forms/setup/).
   Set `NETLIFY_FORM_TEST=true` for production builds only.
2. For alerts, verify `notify.fairanchor.ca` as a
   [Resend sending subdomain](https://resend.com/docs/dashboard/domains/introduction).
   Add the requested records at your current DNS provider. Preserve existing
   mailbox records. Verify `info@fairanchor.ca` receives mail. Create a
   sending-only key restricted to the verified subdomain.
3. In Netlify's environment settings add `RESEND_API_KEY` as a secret and
   `RESEND_TEST_ALERTS=true` for production functions. Use the narrowest
   available scope and allow only trusted deploys to access secrets. Never use
   NEXT_PUBLIC_, Git, logs or chat for the key. Skip steps 2 and 3 for Forms alone.
4. Redeploy. Confirm `fairanchor-test` appears under Forms and the
   `test-alert` function deployed. Open `/delivery-test.html` on the private
   primary URL and click once. Check verified and spam submissions, Resend's
   delivery status and the mailbox separately. The fixed alert comes from
   `alerts@notify.fairanchor.ca`. Repeating the same test on the same build
   reuses its Resend idempotency key.
5. Unset both test flags and remove or revoke the test key. Redeploy. Verify
   the test page is gone. Delete the test submission and form from Netlify.
   Keep old deploys private.

## Before public launch

Run `npm run check:launch` in web. Resolve all pending copy and approvals,
hide or replace the portrait placeholder and confirm the final HTTPS origin.
Only change the production release setting once the checks are addressed.
Keep other contexts in preview and confirm the live privacy settings separately.

The contact form currently validates locally. Before accepting real inquiries,
implement and verify server-side validation, spam protection, rate limits,
receipt and failure handling. Agree on access, retention and deletion with the
practitioner. The test function only issues a fixed alert. Avoid notifications
containing submission details. Git access does not authorize access to inquiries.
