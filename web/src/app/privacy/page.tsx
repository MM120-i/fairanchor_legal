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
          <h2>Using this website</h2>
          <p>
            {siteConfig.contactMode === "off"
              ? "The preview form checks fictional entries in your browser only. It does not send or save inquiries."
              : siteConfig.contactMode === "test"
                ? "The delivery test sends fixed fictional details and your selected service to Netlify Forms. Use it only to test delivery."
                : "We use your name, email address and inquiry details to review and respond to your request. Netlify Forms stores submissions and screens them for spam using Akismet. Keep sensitive information out of your message."}{" "}
            There is no account login, payment facility or document upload. No
            marketing analytics are installed.
          </p>
        </section>
        <section>
          <h2>Office map</h2>
          <p>
            When the office map comes into view, your browser connects to Google
            Maps to display it. Google receives your IP address and browser
            information. See{" "}
            <a className="underline" href="https://policies.google.com/privacy">
              Google’s privacy policy
            </a>{" "}
            for details.
          </p>
        </section>
        <section>
          <h2>Email and messaging</h2>
          <p>
            When you use a messaging app or open the map, the provider’s own
            privacy terms apply. Avoid sharing sensitive details by text or
            messaging app.
          </p>
          <p>
            Email links open your email application. Messages are handled by the
            email providers and the practice’s mailbox, rather than stored by
            this website. Call before sending sensitive information or
            documents. Our{" "}
            <Link className="underline" href="/disclaimer/">
              legal disclaimer
            </Link>{" "}
            explains what to include in a first message.
          </p>
        </section>
        <section>
          <h2>Hosting and technical information</h2>
          <p>
            Netlify hosts this website and may process IP addresses, browser
            information and request logs to deliver and protect the site. See{" "}
            <a className="underline" href="https://www.netlify.com/privacy/">
              Netlify’s privacy notice
            </a>
            . [Processing locations and log retention pending.]
          </p>
          {siteConfig.contactMode !== "off" && (
            <p>
              Netlify stores a random submission ID and status to prevent repeat
              submissions. Resend sends the practice a notification after spam
              screening. That email excludes your contact details and message.
            </p>
          )}
        </section>
        <section>
          <h2>Privacy questions and retention</h2>
          <p>
            [Business privacy contact, email provider, purposes of use, access
            arrangements, email retention and deletion, and the process for
            privacy requests pending practitioner approval.]
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
