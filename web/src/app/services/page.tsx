import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
import { ServiceList } from "@/components/service-list";

export const metadata = pageMetadata(
  "Services",
  "Explore FairAnchor’s proposed traffic and provincial offences practice areas.",
  "/services/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Services"
      title="Our services"
      intro="Choose the type of ticket or matter you want to learn about. Each page explains what the first discussion may cover."
    >
      <DraftNotice />
      <h2 className="service-list-heading">
        Traffic tickets & provincial offences
      </h2>
      <ServiceList />
      <ContactCTA />
    </PageFrame>
  );
}
