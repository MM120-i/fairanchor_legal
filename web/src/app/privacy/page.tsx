import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
import { pageMetadata } from "@/lib/seo";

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
      intro="How this development preview handles information, and what still needs confirmation."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>Using this website</h2>
          <p>
            The development contact form checks fictional entries in your
            browser only. It does not send or save inquiries. There is no
            account login, payment facility or document upload. No marketing
            analytics are installed.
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
            this website. Keep initial messages brief and avoid confidential
            documents until suitable arrangements have been agreed.
          </p>
        </section>
        <section>
          <h2>Hosting and technical information</h2>
          <p>
            Netlify hosts the online preview and may process IP addresses,
            browser information and request logs to deliver and protect the
            site. See{" "}
            <a className="underline" href="https://www.netlify.com/privacy/">
              Netlify’s privacy notice
            </a>
            . [Processing locations and log retention pending.]
          </p>
          <p>
            A separate delivery test uses fictional information with Netlify
            Forms. If enabled, Resend sends a test alert to the practice. The
            test does not use entries from the contact page.
          </p>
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
