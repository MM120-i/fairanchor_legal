import { T, BengaliLink } from "@/components/language";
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
        <div className="portrait-placeholder">
          <span className="portrait-monogram" aria-hidden="true">
            FA
          </span>
          <div>
            <strong>
              <T>Meet your practitioner</T>
            </strong>
            <p>
              <T>[Approved photograph pending]</T>
            </p>
          </div>
        </div>
        <div className="profile-copy" id="syed-monzur-ali">
          <p className="eyebrow">
            <T>The person behind the practice</T>
          </p>
          <h2>
            <T>Syed Monzur Ali, MBA</T>
          </h2>
          <p className="profile-designation">
            <T>
              {
                "Licensed Paralegal · Notary Public · Commissioner for Taking Affidavits"
              }
            </T>
          </p>
          <p>
            <T>
              {
                "Syed Monzur Ali leads FairAnchor and is a licensed paralegal and member of the Law Society of Ontario (LSO). He helps clients with provincial offences, including traffic tickets and Highway Traffic Act matters, as well as Small Claims Court and Landlord and Tenant Board disputes."
              }
            </T>
          </p>
          <p>
            <T>
              {
                "He listens to your concerns and explains your options in plain language so you can make informed decisions."
              }
            </T>
          </p>
          {siteConfig.notary && (
            <p>
              <T>
                {
                  "His appointment as a Notary Public took effect on November 24, 2026. It is a lifetime appointment, subject to maintaining an active licence in good standing with the Law Society of Ontario."
                }
              </T>{" "}
              <Link href="/services/notary/" className="underline">
                <T>Learn about notary appointments.</T>
              </Link>
            </p>
          )}
          <ButtonLink href="/contact/" variant="secondary">
            <T>Contact the practice</T>
          </ButtonLink>
        </div>
      </div>
      <section className="approach-section" aria-labelledby="approach-title">
        <p className="eyebrow">
          <T>Our approach</T>
        </p>
        <h2 id="approach-title">
          <T>What matters to FairAnchor</T>
        </h2>
        <div className="principles-grid">
          <div>
            <span aria-hidden="true">01</span>
            <h3>
              <T>Listening first</T>
            </h3>
            <p>
              <T>
                {
                  "Taking the time to understand the question and the circumstances."
                }
              </T>
            </p>
          </div>
          <div>
            <span aria-hidden="true">02</span>
            <h3>
              <T>Clear explanations</T>
            </h3>
            <p>
              <T>
                {
                  "Discussing the process, scope and expectations in plain language."
                }
              </T>
            </p>
          </div>
          <div>
            <span aria-hidden="true">03</span>
            <h3>
              <T>Thoughtful preparation</T>
            </h3>
            <p>
              <T>
                {"A considered approach to the work agreed with each client."}
              </T>
            </p>
          </div>
        </div>
      </section>
      <section className="area-panel">
        <h2>
          <T>Consultations in</T> <T>{siteConfig.languages}</T>
        </h2>
        <p lang="bn">
          <BengaliLink className="underline">
            বাংলায় আমাদের সেবাগুলো দেখুন
          </BengaliLink>
        </p>
        <p>
          <T>Meet in person by appointment at</T> <T>{siteConfig.address}</T>
          <T>, by phone or virtually.</T>
        </p>
        <p>
          <T>{siteConfig.hours}</T>
          <T>.</T>
        </p>
      </section>
      <ContactCTA />
    </PageFrame>
  );
}
