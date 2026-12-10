import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";
import { services } from "@/lib/services";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);

  if (!s) {
    notFound();
  }

  return pageMetadata(s.title, s.description, `/services/${s.slug}/`);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <PageFrame
      servicePage
      eyebrow="Practice area / Draft"
      title={service.title}
      intro={service.intro}
    >
      <DraftNotice />
      <div className="split">
        <div className="prose-sections">
          <section>
            <h2>Start with the facts.</h2>
            <p>{service.description}</p>
            <p>
              [Practitioner-approved explanation of this service and its scope
              pending.]
            </p>
          </section>
          <section>
            <h2>What the first discussion covers</h2>
            <ul>
              <li>The nature of the notice or allegation.</li>
              <li>
                Whether the matter fits the practice and any potential conflict.
              </li>
              <li>The proposed scope, communication arrangements and fees.</li>
            </ul>
          </section>
          <section>
            <h2>What to have ready</h2>
            <p>
              Keep the notice, correspondence and relevant dates available for a
              consultation. This website does not accept document uploads.
            </p>
          </section>
          <section>
            <h2>Fees and expectations</h2>
            <p>
              [Service-specific fee and scope pending approval.] No result can
              be guaranteed. An inquiry does not establish representation.
            </p>
          </section>
        </div>
        <aside className="side-note">
          <nav className="service-sidebar" aria-label="Other services">
            <h2>Browse services</h2>
            <ul>
              {services.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/services/${item.slug}/`}
                    aria-current={item.slug === slug ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <h2 className="text-2xl">Before you get in touch</h2>
          <p>
            Keep the first message brief. Avoid identification numbers, detailed
            evidence or confidential documents.
          </p>
          <h3>Official information</h3>
          <a
            className="text-link"
            href="https://www.ontariocourts.ca/ocj/provincial-offences/"
          >
            Ontario Court of Justice: provincial offences →
          </a>
          <p className="text-sm">
            External resource. FairAnchor is not affiliated with the court.
          </p>
        </aside>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
