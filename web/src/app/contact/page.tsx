import { PageFrame } from "@/components/page-frame";
import { ContactForm } from "@/components/contact-form";
import { EmailContact } from "@/components/email-contact";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact FairAnchor",
  "Find FairAnchor’s email contact details and information about getting in touch.",
  "/contact/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Contact"
      title="Contact us"
      intro="Ask about a service, tell us the topic, and share a brief outline of your inquiry."
    >
      <div className="split">
        <ContactForm />
        <aside className="side-note">
          <h2 id="email-heading">Email FairAnchor</h2>
          <EmailContact />
          <p className="mt-6">
            Keep your first message brief. Please avoid sending identification,
            confidential documents or detailed evidence before arrangements have
            been agreed with the practitioner.
          </p>
          <p>
            Sending an email does not establish a client relationship or confirm
            that the practice can assist. No response time is promised here.
          </p>
          <h3>Practice information</h3>
          <dl>
            <dt>Service area</dt>
            <dd>{siteConfig.serviceArea.join(" / ")}</dd>
            <dt>Phone</dt>
            <dd>{siteConfig.phone ?? "[Business phone pending]"}</dd>
            <dt>Office</dt>
            <dd>{siteConfig.address ?? "[Office arrangements pending]"}</dd>
            <dt>Hours</dt>
            <dd>{siteConfig.hours ?? "[Office hours pending]"}</dd>
          </dl>
        </aside>
      </div>
    </PageFrame>
  );
}
