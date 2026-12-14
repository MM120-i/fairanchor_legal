import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
import { trafficServices } from "@/lib/services";
import { ServiceList } from "@/components/service-list";

export const metadata = pageMetadata(
  "Services",
  "Explore traffic tickets, Small Claims Court and Landlord and Tenant Board services.",
  "/services/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Services"
      title="Our services"
      intro="Choose a practice area to learn how FairAnchor may help and what to have ready for an initial discussion."
    >
      <DraftNotice />
      <ServiceList />
      {siteConfig.notary && (
        <section className="area-panel">
          <h2>Notary services & affidavits</h2>
          <p>
            Syed Monzur Ali is a Notary Public and Commissioner for Taking
            Affidavits.{" "}
            <Link className="text-link" href="/contact/">
              Contact us about your document and arrange an appointment.
            </Link>
          </p>
        </section>
      )}
      <h2 className="service-list-heading">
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
