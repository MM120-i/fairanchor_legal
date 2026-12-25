import { T, BengaliLink } from "@/components/language";

import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
import { trafficServices } from "@/lib/services";
import { ServiceList } from "@/components/service-list";

export const metadata = pageMetadata(
  "Paralegal & Notary Services in Toronto and the GTA",
  "Explore FairAnchor’s traffic ticket, Small Claims Court, Landlord and Tenant Board and notary services in English and Bengali.",
  "/services/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Services"
      banner="contracts"
      title="Paralegal and notary services"
      intro="FairAnchor serves Toronto and the GTA from Scarborough. Choose a service to see what we can help with and what to have ready when you call."
    >
      <DraftNotice />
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
      <ContactCTA />
    </PageFrame>
  );
}
