import Link from "next/link";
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
      <h2 className="service-list-heading">Practice areas</h2>
      <ServiceList />
      <p className="section-footnote">
        Prefer Bengali?{" "}
        <Link href="/bengali/" lang="bn">
          বাংলায় আমাদের সেবাগুলো দেখুন
        </Link>
      </p>
      <h2 className="service-list-heading mt-10">
        Traffic tickets & provincial offences
      </h2>
      <p>
        Find your traffic topic below. The practice reviews scope and
        suitability before accepting a matter.
      </p>
      <ServiceList items={trafficServices} />
      <ContactCTA />
    </PageFrame>
  );
}
