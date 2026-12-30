import { AboutPreview } from "@/components/about-preview";
import { notaryServices } from "@/lib/service-catalog";
import { ConsultationDetails } from "@/components/consultation";
import { PracticeHours } from "@/components/practice-hours";
import { FeeSummary } from "@/components/fee-summary";
import { LocalizedLink as Link, T } from "@/components/language";
import { PageFrame } from "@/components/page-frame";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "স্কারবোরো ও টরন্টোতে বাংলায় প্যারালিগাল সেবা",
  "ট্রাফিক টিকিট, ছোট অঙ্কের দাবি ও বাড়িভাড়া নিয়ে বিরোধের বিষয়ে বাংলায় কথা বলুন। স্কারবোরো থেকে টরন্টো ও জিটিএ এলাকায় সেবা দিচ্ছে ফেয়ারঅ্যাঙ্কর।",
  "/bengali/",
  "bn_CA",
);

export default function BengaliPage() {
  return (
    <>
      <PageFrame
        showPhone
        eyebrow="Services in Bengali"
        title={
          siteConfig.notary
            ? "Paralegal and notary services in Bengali"
            : "Paralegal services in Bengali"
        }
        intro={
          <>
            <T>{siteConfig.serviceAreaStatement}</T>{" "}
            <T>
              Discuss your matter in Bengali with licensed paralegal Syed Monzur
              Ali.
            </T>
          </>
        }
      >
        <div className="split bengali-services">
          <div className="prose-sections">
            <section>
              <h2>
                <T>Traffic tickets and provincial offences</T>
              </h2>
              <p>
                <T>
                  {
                    "Ask about speeding, red lights, licensing or insurance charges. Check your ticket for the charge and next date."
                  }
                </T>
              </p>
              <Link className="text-link" href="/services/provincial-offences/">
                <T>Traffic tickets &amp; provincial offences →</T>
              </Link>
            </section>
            <section>
              <h2>
                <T>Claims for money and personal property</T>
              </h2>
              <p>
                <T>
                  {
                    "Unpaid for work, facing a contract dispute or responding to a claim? Discuss how we can help you file or defend a Small Claims Court claim."
                  }
                </T>
              </p>
              <Link className="text-link" href="/services/small-claims/">
                <T>Small Claims Court →</T>
              </Link>
            </section>
            <section>
              <h2>
                <T>Disputes between landlords and tenants</T>
              </h2>
              <p>
                <T>
                  {
                    "Landlords and tenants can ask about rent arrears, repairs or eviction notices. Mention any hearing date when we first speak."
                  }
                </T>
              </p>
              <Link className="text-link" href="/services/landlord-tenant/">
                <T>Landlord &amp; Tenant Board →</T>
              </Link>
            </section>
            {siteConfig.notary && (
              <section>
                <h2>
                  <T>Notarization and affidavits</T>
                </h2>
                <p>
                  <T>{notaryServices}</T>
                </p>
                <Link className="text-link" href="/services/notary/">
                  <T>Notary services &amp; affidavits →</T>
                </Link>
              </section>
            )}
          </div>
          <aside className="side-note">
            <h2>
              <T>Would you like to speak Bengali?</T>
            </h2>
            <p>
              <ConsultationDetails />
            </p>
            <p>
              <T>
                {
                  "Do not send confidential information, identification numbers or documents by email or message. Call first to discuss secure sharing."
                }
              </T>
            </p>
            <Link className="text-link" href="/disclaimer/">
              <T>Legal disclaimer →</T>
            </Link>
            {siteConfig.email && (
              <a
                className="text-link"

                href={`mailto:${siteConfig.email}`}
              >
                {siteConfig.email}
              </a>
            )}
            <h3>
              <T>Consultation hours</T>
            </h3>
            {siteConfig.receivesClients && (
              <p>
                <T bn={siteConfig.addressBn}>{siteConfig.address}</T>
              </p>
            )}
            <p>
              <PracticeHours />
            </p>
            <h3>
              <T>What are the fees?</T>
            </h3>
            <p>
              <FeeSummary />
            </p>
            <Link className="text-link" href="/fees/">
              <T>Fees and expenses →</T>
            </Link>
          </aside>
        </div>
        <p className="notice mt-10">
          <T>
            {
              "Contact alone does not confirm representation or extend deadlines."
            }
          </T>
        </p>
      </PageFrame>
      <AboutPreview />
    </>
  );
}
