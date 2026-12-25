import { T } from "@/components/language";
import Link from "next/link";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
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
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>
            <T>Using this website</T>
          </h2>
          <p>
            <T>
              {siteConfig.contactMode === "off"
                ? "The preview form checks fictional entries in your browser only. It does not send or save inquiries."
                : siteConfig.contactMode === "test"
                  ? "The delivery test sends fixed fictional details and your selected service to Netlify Forms. Use it only to test delivery."
                  : "We use your name, email address and inquiry details to review and respond to your request. Netlify Forms stores submissions and screens them for spam using Akismet. Keep sensitive information out of your message."}
            </T>{" "}
            <T>
              There is no account login, payment facility or document upload. No
              marketing analytics are installed.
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
            <T>. [Processing locations and log retention pending.]</T>
          </p>
          {siteConfig.contactMode !== "off" && (
            <p>
              <T>
                Netlify stores a random submission ID and status to prevent
                repeat submissions. Resend sends the practice a notification
                after spam screening. That email excludes your contact details
                and message.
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
              [Business privacy contact, email provider, purposes of use, access
              arrangements, email retention and deletion, and the process for
              privacy requests pending practitioner approval.]
            </T>
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
