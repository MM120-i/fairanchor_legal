import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import Link from "next/link";

import {
  services,
  practiceAreas,
  trafficServices,
  relatedTrafficTopics,
} from "@/lib/services";

import { ServiceList } from "@/components/service-list";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

async function findService(params: Props["params"]) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);

  if (!service) {
    notFound();
  }

  return service;
}

export async function generateMetadata({ params }: Props) {
  const service = await findService(params);

  return pageMetadata(
    service.searchTitle ?? `${service.title} in Ontario`,
    service.searchDescription,
    `/services/${service.slug}/`,
  );
}

export default async function Page({ params }: Props) {
  const service = await findService(params);
  const related = relatedTrafficTopics(service.slug);

  return (
    <PageFrame
      service={service}
      eyebrow="Services"
      title={service.title}
      intro={service.intro}
    >
      <DraftNotice />
      <div className="split">
        <div className="prose-sections">
          <section>
            <h2>About this service</h2>
            <p>{service.description}</p>
          </section>
          {service.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <ul>
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
          {service.group === "traffic" && (
            <section>
              <h2>How FairAnchor may help</h2>
              <p>
                Depending on the matter and agreed services, work may include
                reviewing documents and available evidence, explaining
                procedural options, preparing materials and representation in
                permitted proceedings.
              </p>
            </section>
          )}
          <section>
            <h2>Before we begin</h2>
            <p>
              The practitioner checks scope, availability and potential
              conflicts before accepting a matter. The work, fees and
              responsibilities are agreed before representation begins.
            </p>
            <p>
              Keep relevant notices, correspondence and dates available. Please
              do not send sensitive documents through the general inquiry form.
            </p>
            <Link href="/fees/">Read about fees and additional costs →</Link>
          </section>
          <p className="notice">
            General information, not advice for your case. Outcomes are not
            guaranteed. Contacting FairAnchor does not extend a deadline or
            confirm representation.
          </p>
        </div>
        <aside className="side-note">
          <nav className="service-sidebar" aria-label="Other services">
            <h2>Practice areas</h2>
            <ul>
              {practiceAreas.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/services/${item.slug}/`}
                    aria-current={
                      item.slug === service.slug ? "page" : undefined
                    }
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {related.length > 0 && (
            <nav
              className="service-sidebar"
              aria-label="Related traffic topics"
            >
              <h2>Related traffic topics</h2>
              <ul>
                {related.map((topic) => (
                  <li key={topic.slug}>
                    <Link href={`/services/${topic.slug}/`}>{topic.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <h2>Have a date coming up?</h2>
          <p>
            Include the next deadline or appearance date in your brief inquiry.
            Continue to follow the instructions on your documents.
          </p>
        </aside>
      </div>
      {service.slug === "provincial-offences" && (
        <section className="section">
          <h2>Traffic topics</h2>
          <ServiceList items={trafficServices} />
        </section>
      )}
      <ContactCTA />
    </PageFrame>
  );
}
