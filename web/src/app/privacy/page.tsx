import { T } from "@/components/language";
import Link from "next/link";
import { PageFrame, ContactCTA } from "@/components/page-frame";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Website privacy notice",
  "How FairAnchor handles website visits, form entries and contact by email or messaging app.",
  "/privacy/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Privacy"
      title="Website privacy notice"
      intro="How FairAnchor handles website visits and initial inquiries."
    >
      <div className="prose-sections">
        <section>
          <h2>
            <T>Using this website</T>
          </h2>
          <p>
            <T>
              {siteConfig.contactMode === "off"
                ? "Call, text or email us directly."
                : siteConfig.localEmail
                  ? "Local test: sends a real email to info@fairanchor.ca through Resend. Use fictional details and test@example.com. Netlify Forms is bypassed."
                  : siteConfig.contactMode === "test"
                    ? "The delivery test stores your entries in Netlify Forms and emails them to the practice. Use fictional details only."
                    : "We use your name, email address and inquiry details to review and respond to your request. Netlify Forms stores submissions and screens them for spam using Akismet. Keep sensitive information out of your message."}
            </T>{" "}
            <T>
              There is no account login, payment facility or document upload. No
              marketing analytics are installed.
            </T>
          </p>
          <p>
            <T>
              When you start the live inquiry form, Cloudflare Turnstile checks
              your browser for spam. The site sends a verification token to
              Cloudflare for this check, without the text of your inquiry.
            </T>
          </p>
          <p>
            <T>
              Your language preference is saved in this browser when you use the
              language switch.
            </T>
          </p>
        </section>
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
            <a className="underline" href="https://policies.google.com/privacy">
              <T>Google’s privacy policy</T>
            </a>{" "}
            <T>for details.</T>
          </p>
        </section>
        <section>
          <h2>
            <T>Email and messaging</T>
          </h2>
          <p>
            <T>
              When you use a messaging app or open the map, the provider’s own
              privacy terms apply. Avoid sharing sensitive details by text or
              messaging app.
            </T>
          </p>
          <p>
            <T>
              Email links open your email application. Messages are handled by
              the email providers and the practice’s mailbox, rather than stored
              by this website. Call before sending sensitive information or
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
          {siteConfig.contactMode !== "off" && !siteConfig.localEmail && (
            <p>
              <T>
                When submissions are enabled, Netlify stores a random submission
                ID and status to prevent duplicates. After spam screening,
                Resend sends your name, email address, selected service, topic
                and message to our Zoho Mail inbox.
              </T>
            </p>
          )}
        </section>
        <section>
          <h2>
            <T>Privacy questions and retention</T>
          </h2>
          {!siteConfig.isPublic && (
            <p className="notice">
              <T>
                Proposed policy for review. This policy is not yet in effect.
              </T>
            </p>
          )}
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
              from Netlify Forms and our mailbox within 30 days of closing it.
              We delete copies we no longer need and keep records needed for
              conflict checks or legal and professional obligations.
            </T>
          </p>
          <p>
            <T>
              For a privacy question or a request to access, correct or delete
              your information, contact Syed Monzur Ali at
            </T>{" "}
            <a className="underline" href="mailto:info@fairanchor.ca">
              info@fairanchor.ca
            </a>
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
