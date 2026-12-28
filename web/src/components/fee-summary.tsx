import { T } from "@/components/language";
import { siteConfig } from "@/lib/site-config";

// Inline content also fits the FAQ answer paragraph.
export function FeeSummary() {
  const fees = siteConfig.fees;

  const details = [
    ["Hourly work covered", fees.hourly_coverage],
    ["Minimum charge", fees.minimum_charge],
    ["Billing increment", fees.billing_increment],
  ];

  return (
    <>
      <strong>
        <T
          bn={`প্রতি ঘণ্টায় $${fees.hourly_cad.toLocaleString("bn-BD")} এবং প্রযোজ্য এইচএসটি`}
        >{`$${fees.hourly_cad} per hour plus HST`}</T>
        <T>.</T>
      </strong>{" "}
      {details.map(([label, value]) =>
        value.trim() ? (
          <span key={label}>
            <T>{label}</T> — <T>{value.trim()}</T>{" "}
          </span>
        ) : null,
      )}
      {fees.flat_fee && (
        <>
          <T>
            A flat fee is quoted in writing before work begins. It covers only
            the work listed in the quote. Additional work is separate.
          </T>{" "}
        </>
      )}
      <T>
        HST, disbursements, third-party charges, court filing fees, fines and
        the victim surcharge are separate when applicable.
      </T>
    </>
  );
}
