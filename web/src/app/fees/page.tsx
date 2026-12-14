import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { PageFrame, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Paralegal fees and free initial consultation",
  "Compare hourly and flat fees, see which expenses are separate and arrange a free 15-minute initial consultation.",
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
          <h2>{siteConfig.consultation}</h2>
          <p>
            Meet in person by appointment, by phone or virtually. There’s no
            obligation to continue.
          </p>
        </section>
        <section>
          <h2>Two ways to pay for professional services</h2>
          <ul>
            <li>
              <strong>Hourly fee of {siteConfig.hourlyRate}.</strong> We charge
              for time spent on the work agreed with you.
            </li>
            <li>
              <strong>Flat fee.</strong> We agree on a fixed amount in advance
              based on the nature, complexity and requirements of your matter.
            </li>
          </ul>
        </section>
        <section>
          <h2>What costs are separate?</h2>
          <p>
            You are responsible for the following costs when they apply. We
            explain them in advance whenever reasonably possible.
          </p>
          <ul>
            <li>Harmonized Sales Tax (HST)</li>
            <li>
              Expenses paid on your behalf (disbursements) and third-party
              charges
            </li>
            <li>Court filing fees and other court charges</li>
            <li>
              Court-imposed fines, penalties and the victim fine surcharge
            </li>
          </ul>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
