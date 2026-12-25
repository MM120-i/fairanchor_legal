import { T } from "@/components/language";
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
          <h2>
            <T>{siteConfig.consultation}</T>
          </h2>
          <p>
            <T>
              Meet in person by appointment, by phone or virtually. There’s no
              obligation to continue.
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Two ways to pay for professional services</T>
          </h2>
          <ul>
            <li>
              <strong>
                <T>Hourly fee of</T> {siteConfig.hourlyRate}
                <T>.</T>
              </strong>{" "}
              <T>We charge for time spent on the work agreed with you.</T>
            </li>
            <li>
              <strong>
                <T>Flat fee.</T>
              </strong>{" "}
              <T>
                We agree on a fixed amount in advance based on the nature,
                complexity and requirements of your matter.
              </T>
            </li>
          </ul>
        </section>
        <section>
          <h2>
            <T>What costs are separate?</T>
          </h2>
          <p>
            <T>
              You are responsible for the following costs when they apply. We
              explain them in advance whenever reasonably possible.
            </T>
          </p>
          <ul>
            <li>
              <T>Harmonized Sales Tax (HST)</T>
            </li>
            <li>
              <T>
                Expenses paid on your behalf (disbursements) and third-party
                charges
              </T>
            </li>
            <li>
              <T>Court filing fees and other court charges</T>
            </li>
            <li>
              <T>
                Court-imposed fines, penalties and the victim fine surcharge
              </T>
            </li>
          </ul>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
