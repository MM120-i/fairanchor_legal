import { LocalizedLink as Link, T } from "@/components/language";
import { PageFrame, ContactCTA } from "@/components/page-frame";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Website privacy notice",
  "Learn how FairAnchor in Scarborough handles website visits, language settings, messages and initial inquiries, and how to raise a privacy concern.",
  "/privacy/",
);

export default function Page() {
  const dates = siteConfig.privacyDates;
  const live = siteConfig.contactMode === "live";

  // TODO(privacy): Confirm hosting logs, server-side analytics, processing regions
  // (including the US), and log/backup retention with each provider.
  // TODO(privacy): Verify Google Maps and Turnstile data handling, messaging
  // and email provider terms, the Netlify Forms/Akismet settings and actual
  // Resend delivery to Zoho Mail. Confirm retention of submission IDs and status.
  // TODO(privacy): Practitioner to confirm authorized access, conflict-review
  // use, the 30-day deletion review and exceptions, and who handles privacy
  // requests and identity checks at info@fairanchor.ca.
  return (
    <PageFrame
      eyebrow="Privacy"
      title="Website privacy notice"
      intro="How FairAnchor handles website visits and initial inquiries."
    >
      <div className="prose-sections">
        {dates ? (
          <dl className="mb-8 flex flex-wrap gap-x-10 gap-y-3">
            <div>
              <dt className="font-semibold">
                <T>Effective date</T>
              </dt>
              <dd>
                <time dateTime={dates.effective}>{dates.effective}</time>
              </dd>
            </div>
            <div>
              <dt className="font-semibold">
                <T>Last updated</T>
              </dt>
              <dd>
                <time dateTime={dates.updated}>{dates.updated}</time>
              </dd>
            </div>
          </dl>
        ) : (
          <p className="notice privacy-status">
            <strong>
              <T>
                Proposed policy for review. This policy is not yet in effect.
              </T>
            </strong>
          </p>
        )}
        <section>
          <h2>
            <T>Using this website</T>
          </h2>
          <p>
            <T>
              {siteConfig.contactMode === "off"
                ? "The website inquiry form is off. You can call or text us directly."
                : siteConfig.localEmail
                  ? "Local test: sends a real email to the practice inbox through Resend. Use fictional details and test@example.com. Netlify Forms is bypassed."
                  : siteConfig.contactMode === "test"
                    ? "This form is for testing only. Use fictional details only."
                    : "We use your name, email address and inquiry details to review and respond to your request. Netlify Forms stores submissions and screens them for spam using Akismet. Keep sensitive information out of your message."}
            </T>{" "}
            <T>
              There is no account login, payment facility or document upload.
            </T>
          </p>
          {live && (
            <p>
              <T>
                When you start the live inquiry form, Cloudflare Turnstile
                checks your browser for spam using signals such as your IP
                address and browser information. The site sends a verification
                token to Cloudflare for this check, without the text of your
                inquiry.
              </T>
            </p>
          )}
        </section>
        <section>
          <h2>
            <T>Cookies, language and external links</T>
          </h2>
          <p>
            <T>
              The page address keeps your language choice as you browse. The
              switch does not use local storage.
            </T>
          </p>
          {siteConfig.measurement.ga4 ? (
            <p lang="en">
              We use Google Analytics 4 to measure page visits. Google receives
              page addresses and titles, browser and device information and your
              IP address when your browser connects. Analytics may use cookies
              to distinguish visitors and sessions. Fonts come from this site or
              your device. Social media and WhatsApp links open external
              services only when you follow them. See{" "}
              <a
                className="text-link"
                href="https://policies.google.com/privacy"
              >
                Google’s privacy policy
              </a>
              .
            </p>
          ) : (
            <p>
              <T>
                Our website code does not set cookies or load advertising or
                analytics scripts. Fonts come from this site or your device.
                Social media and WhatsApp links open external services only when
                you follow them.
              </T>
            </p>
          )}
          {siteConfig.measurement.verification && (
            <p lang="en">
              We use a Google Search Console verification tag to confirm site
              ownership. This tag does not set cookies or send visitor data.
            </p>
          )}
          {live && (
            <p>
              <T>
                Cloudflare Turnstile returns a one-time verification token.
                Depending on its security settings, Cloudflare may also use a
                clearance cookie.
              </T>
            </p>
          )}
        </section>
        {siteConfig.receivesClients && (
          <section>
            <h2>
              <T>Office map</T>
            </h2>
            <p>
              <T>
                When the office map comes into view, your browser connects to
                Google Maps to display it. Google receives your IP address and
                browser information. See
              </T>{" "}
              <a
                className="underline"
                href="https://policies.google.com/privacy"
              >
                <T>Google’s privacy policy</T>
              </a>{" "}
              <T>for details.</T>
            </p>
            <p>
              <T>
                Google may use cookies when the map loads, depending on your
                browser and Google settings.
              </T>
            </p>
          </section>
        )}
        <section>
          <h2>
            <T>Email and messaging</T>
          </h2>
          <p>
            <T>
              WhatsApp messages go to the practice phone. Texts and messages on
              WhatsApp, imo, Telegram and Viber may remain on devices or in
              backups. Each provider has its own privacy and retention
              practices. These channels are not for secure document sharing.
            </T>
          </p>
          <p>
            <T>
              Direct email goes through your email provider and the practice’s
              Zoho Mail inbox. Call before sending sensitive information or
              documents. Our
            </T>{" "}
            <Link className="underline" href="/disclaimer/">
              <T>legal disclaimer</T>
            </Link>{" "}
            <T>explains what to include in a first message.</T>
          </p>
        </section>
        <section>
          <h2>
            <T>Hosting and technical information</T>
          </h2>
          <p>
            <T>
              Netlify hosts this website and may process IP addresses, browser
              information and request logs to deliver and protect the site. See
            </T>{" "}
            <a className="underline" href="https://www.netlify.com/privacy/">
              <T>Netlify’s privacy notice</T>
            </a>
            <T>
              . Our providers may process information outside Canada, including
              in the United States. Their retention periods for technical logs
              and backups may differ from ours.
            </T>
          </p>
          {live && (
            <p>
              <T>
                When submissions are enabled, Netlify stores a random submission
                ID and status to prevent duplicates and confirm delivery. After
                spam screening, Resend sends your contact information, preferred
                contact method, notice and matter type, and any court, date or
                question you provide to our Zoho Mail inbox.
              </T>
            </p>
          )}
        </section>
        <section>
          <h2>
            <T>Privacy questions and retention</T>
          </h2>
          <p>
            <T>
              Only the practitioner and people authorized to handle inquiries
              may access them. We use your information to respond to you, check
              for conflicts and determine whether we can help.
            </T>
          </p>
          <p>
            <T>
              If we do not take your matter, we review the inquiry for deletion
              within 30 days of closing it.
            </T>{" "}
            <T>
              {live
                ? "This covers our mailbox and Netlify Forms."
                : "This covers our mailbox."}
            </T>{" "}
            <T>
              We delete copies we no longer need and keep records needed for
              conflict checks or legal and professional obligations.
            </T>
          </p>
          <p>
            <T>
              For a privacy question or a request to access, correct or delete
              your information, contact Syed Monzur Ali at
            </T>{" "}
            {siteConfig.email ? (
              <a className="underline" href={"mailto:" + siteConfig.email}>
                {siteConfig.email}
              </a>
            ) : (
              <a className="underline" href={"tel:" + siteConfig.phoneNumber}>
                {siteConfig.phone}
              </a>
            )}
            <T>
              . We may need to verify your identity. Please do not email
              identification documents.
            </T>
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
