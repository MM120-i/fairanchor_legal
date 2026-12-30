import { PracticeHours } from "@/components/practice-hours";
import { LocalizedLink as Link, T, BengaliLink } from "@/components/language";
import { Highlights } from "@/components/highlights";
import { PractitionerPortrait } from "@/components/practitioner-portrait";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, ContactCTA } from "@/components/page-frame";
import { ConsultationLink } from "@/components/consultation";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Syed Monzur Ali, MBA – Scarborough paralegal",
  "Meet Syed Monzur Ali, MBA, a licensed paralegal and notary public in Scarborough. Learn about his work with Toronto clients in English and Bengali.",
  "/about/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="About us"
      banner="toronto"
      highlights={<Highlights page="about" />}
      title="About FairAnchor"
      intro={
        <>
          <T>{siteConfig.serviceAreaStatement}</T>{" "}
          <T>Paralegal and notary services in Scarborough.</T>
        </>
      }
    >
      <div className="about-profile" id="syed-monzur-ali">
        <PractitionerPortrait />
        <div className="profile-copy">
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
          <ConsultationLink variant="secondary" />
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
          <T>Meet by phone or online.</T>
        </p>
        {siteConfig.receivesClients && (
          <p>
            <T>Our office is at</T>{" "}
            <T bn={siteConfig.addressBn}>{siteConfig.address}</T>
            <T>.</T>
          </p>
        )}
        <p>
          <PracticeHours />
          <T>.</T>
        </p>
      </section>
      <ContactCTA />
    </PageFrame>
  );
}
