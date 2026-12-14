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
import { QuestionList } from "@/components/question-list";
import { siteConfig } from "@/lib/site-config";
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
  const isNotary = service.group === "notary";

  return (
    <PageFrame
      service={service}
      banner={
        service.group === "traffic" || service.slug === "provincial-offences"
          ? "traffic"
          : service.slug === "landlord-tenant"
            ? "housing"
            : "contracts"
      }
      showPhone={isNotary}
      eyebrow="Services"
      title={service.title}
      intro={service.intro}
    >
      <DraftNotice />
      <div className="split">
        <div className="prose-sections">
          <section>
            <h2>
              {isNotary ? "Your notary in Scarborough" : "About this service"}
            </h2>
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
                We can review your records, explain your options and help
                prepare documents. If you need representation, we’ll discuss
                which proceedings we can attend and what the work would cost.
              </p>
            </section>
          )}
          <section>
            <h2>Common questions</h2>
            <QuestionList questions={service.questions} />
            {isNotary && (
              <a
                className="text-link"
                href="https://www.ontario.ca/page/find-notary-public-or-commissioner-oaths-taking-affidavits"
              >
                Ontario’s guide to notaries and commissioners
              </a>
            )}
          </section>
          {!isNotary && (
            <section>
              <h2>Before we begin</h2>
              <p>
                We check whether we can take your matter and whether there’s a
                conflict of interest. We agree on the work and fees with you
                before we start.
              </p>
              <p>
                Keep relevant notices, correspondence and dates available.
                Please do not send sensitive documents through the general
                inquiry form.
              </p>
              <Link className="text-link" href="/fees/">
                Read about fees and additional costs →
              </Link>
            </section>
          )}
          <p className="notice mt-6">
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
                    prefetch={false}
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
                    <Link prefetch={false} href={`/services/${topic.slug}/`}>
                      {topic.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {isNotary ? (
            <>
              <h2>Arrange an appointment</h2>
              <p>{siteConfig.address}</p>
              <p>{siteConfig.hours}.</p>
              <Link className="text-link" href="/contact/">
                More ways to contact us →
              </Link>
            </>
          ) : (
            <>
              <h2>Have a date coming up?</h2>
              <p>
                Include the next deadline or appearance date in your brief
                inquiry. Continue to follow the instructions on your documents.
              </p>
            </>
          )}
          <p>
            <Link className="text-link" href="/bengali/" lang="bn">
              বাংলায় সেবার তথ্য →
            </Link>
          </p>
        </aside>
      </div>
      {service.slug === "provincial-offences" && (
        <section className="section">
          <h2>Traffic topics</h2>
          <ServiceList items={trafficServices} />
        </section>
      )}
      {!isNotary && <ContactCTA />}
    </PageFrame>
  );
}
