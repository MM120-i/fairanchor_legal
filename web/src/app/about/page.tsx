import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
import { ButtonLink } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "About FairAnchor",
  "Learn about FairAnchor, the practitioner and the proposed approach to client service.",
  "/about/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="About us"
      title="About FairAnchor"
      intro="Get to know the practice and the person behind it."
    >
      <DraftNotice />
      <div className="about-profile">
        <div
          className="portrait-placeholder"
          role="img"
          aria-label="Practitioner portrait pending"
        >
          <span className="portrait-monogram" aria-hidden="true">
            FA
          </span>
          <div>
            <strong>Meet your practitioner</strong>
            <p>[Approved photograph pending]</p>
          </div>
        </div>
        <div className="profile-copy">
          <p className="eyebrow">The person behind the practice</p>
          <h2>Syed Monzur Ali, MBA</h2>
          <p className="profile-designation">
            [Verified professional designation and licence details pending]
          </p>
          <p>
            Syed Monzur Ali is the proposed owner of FairAnchor. His approach
            centres on careful listening, clear explanations and respectful
            communication.
          </p>
          <p>
            FairAnchor is being developed around a simple principle: explain the
            process clearly, discuss expectations, and agree on the scope of
            work before proceeding.
          </p>
          <ButtonLink href="/contact/" variant="secondary">
            Contact the practice
          </ButtonLink>
        </div>
      </div>
      <section className="approach-section" aria-labelledby="approach-title">
        <p className="eyebrow">Our approach</p>
        <h2 id="approach-title">What matters to FairAnchor</h2>
        <div className="principles-grid">
          <div>
            <span aria-hidden="true">01</span>
            <h3>Listening first</h3>
            <p>
              Taking the time to understand the question and the circumstances.
            </p>
          </div>
          <div>
            <span aria-hidden="true">02</span>
            <h3>Clear explanations</h3>
            <p>
              Discussing the process, scope and expectations in plain language.
            </p>
          </div>
          <div>
            <span aria-hidden="true">03</span>
            <h3>Thoughtful preparation</h3>
            <p>A considered approach to the work agreed with each client.</p>
          </div>
        </div>
      </section>
      <section className="area-panel">
        <h2>Based around your community</h2>
        <p>
          {siteConfig.serviceArea.join(" and ")} are the proposed initial
          service areas.
        </p>
        <p>
          Appointments are proposed for Monday to Saturday, 9 am to 5 pm.
          [Office address, hours and language availability awaiting
          confirmation.]
        </p>
      </section>
      <ContactCTA />
    </PageFrame>
  );
}
