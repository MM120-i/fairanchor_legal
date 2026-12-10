import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { services } from "@/lib/services";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = pageMetadata(
  "Services",
  "Explore FairAnchor’s proposed traffic and provincial offences practice areas.",
  "/services/",
);
export default function Page() {
  return (
    <PageFrame
      eyebrow="Services"
      title="Focused support. Thoughtful preparation."
      intro="Traffic and provincial offences are the proposed focus of the practice. Individual suitability is reviewed before an engagement."
    >
      <DraftNotice />
      <div className="service-grid">
        {services.map((s) => (
          <Link
            className="service-card"
            href={`/services/${s.slug}`}
            key={s.slug}
          >
            <h2 className="text-2xl">{s.title}</h2>
            <p>{s.description}</p>
            <span aria-hidden="true">Explore →</span>
          </Link>
        ))}
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
