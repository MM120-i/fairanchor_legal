import { siteConfig } from "@/lib/site-config";
import { FeeSummary } from "@/components/fee-summary";
import { T, BengaliLink } from "@/components/language";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, ContactCTA } from "@/components/page-frame";
import { trafficServices } from "@/lib/services";
import { ServiceList } from "@/components/service-list";

export const metadata = pageMetadata(
  "Paralegal and notary services in Toronto",
  "Explore traffic ticket, Small Claims Court, Landlord and Tenant Board and notary services in Scarborough and Toronto. Get help in English or Bengali.",
  "/services/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Services"
      banner="contracts"
      title="Paralegal and notary services"
      intro={
        <>
          <T>{siteConfig.serviceAreaStatement}</T>{" "}
          <T>
            Choose a service to see what we can help with and what to have ready
            when you call.
          </T>
        </>
      }
    >
      <h2 className="service-list-heading">
        <T>Practice areas</T>
      </h2>
      <ServiceList />
      <p className="section-footnote">
        <T>Prefer Bengali?</T>{" "}
        <BengaliLink>বাংলায় আমাদের সেবাগুলো দেখুন</BengaliLink>
      </p>
      <h2 className="service-list-heading mt-10">
        <T>Traffic tickets &amp; provincial offences</T>
      </h2>
      <p>
        <T>
          Find your traffic topic below. The practice reviews scope and
          suitability before accepting a matter.
        </T>
      </p>
      <ServiceList items={trafficServices} />
      <h2 className="service-list-heading mt-10">
        <T>Fees</T>
      </h2>
      <p>
        <FeeSummary />
      </p>
      <ContactCTA />
    </PageFrame>
  );
}
