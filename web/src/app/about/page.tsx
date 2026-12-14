import Link from "next/link";
import { Highlights } from "@/components/highlights";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
import { ButtonLink } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Syed Monzur Ali, MBA – Scarborough Paralegal",
  "Meet Syed Monzur Ali, MBA, a licensed paralegal and notary public serving Toronto and the GTA.",
  "/about/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="About us"
      banner="meeting"
      highlights={<Highlights page="about" />}
      title="About FairAnchor"
      intro="Paralegal and notary services in Scarborough, with clear advice and personal attention for clients across Toronto and the GTA."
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
        <div className="profile-copy" id="syed-monzur-ali">
          <p className="eyebrow">The person behind the practice</p>
          <h2>Syed Monzur Ali, MBA</h2>
          <p className="profile-designation">
            Licensed Paralegal · Notary Public · Commissioner for Taking
            Affidavits
          </p>
          <p>
            Syed Monzur Ali leads FairAnchor and is a licensed paralegal and
            member of the Law Society of Ontario (LSO). He helps clients with
            provincial offences, including traffic tickets and Highway Traffic
            Act matters, as well as Small Claims Court and Landlord and Tenant
            Board disputes.
          </p>
          <p>
            He listens to your concerns and explains your options in plain
            language so you can make informed decisions.
          </p>
          {siteConfig.notary && (
            <p>
              His appointment as a Notary Public took effect on November 24,
              2026. It is a lifetime appointment, subject to maintaining an
              active licence in good standing with the Law Society of Ontario.{" "}
              <Link href="/services/notary/" className="underline">
                Learn about notary appointments.
              </Link>
            </p>
          )}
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
        <h2>Consultations in {siteConfig.languages}</h2>
        <p lang="bn">
          <Link href="/bengali/" className="underline">
            বাংলায় আমাদের সেবাগুলো দেখুন
          </Link>
        </p>
        <p>
          Meet in person by appointment at {siteConfig.address}, by phone or
          virtually.
        </p>
        <p>{siteConfig.hours}.</p>
      </section>
      <ContactCTA />
    </PageFrame>
  );
}
