import { PageFrame } from "@/components/page-frame";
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
      title="Let’s start with a conversation."
      intro="Contact the practice by email to ask about services and availability."
    >
      <div className="split">
        <section className="prose-sections" aria-labelledby="email-heading">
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
        </section>
        <aside className="side-note">
          <h2 className="text-2xl">Practice information</h2>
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
