import { ConsultationDetails } from "@/components/consultation";
import { FeeSummary } from "@/components/fee-summary";
import { T } from "@/components/language";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Paralegal fees and free initial consultation",
  "Compare hourly rates and flat fees at FairAnchor in Scarborough. See which expenses are separate and what to expect during your free initial consultation.",
  "/fees/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Fees"
      title="Fees & consultations"
      intro="We explain the work, fees and payment arrangements before you decide whether to proceed."
    >
      <div className="prose-sections">
        <section>
          <h2>
            <T>Free initial consultation</T>
          </h2>
          <p>
            <ConsultationDetails />
          </p>
        </section>
        <section>
          <h2>
            <T>Two ways to pay for professional services</T>
          </h2>
          <p>
            <FeeSummary />
          </p>
          <p>
            <T>
              We explain additional costs in advance whenever reasonably
              possible.
            </T>
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
