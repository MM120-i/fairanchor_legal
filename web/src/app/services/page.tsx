import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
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
      title="Paralegal and notary services"
      intro="Choose a practice area to learn how FairAnchor may help and what to have ready for an initial discussion."
    >
      <DraftNotice />
      <h2 className="service-list-heading">Practice areas</h2>
      <ServiceList />
      {siteConfig.notary && (
        <section id="notary" className="area-panel">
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
