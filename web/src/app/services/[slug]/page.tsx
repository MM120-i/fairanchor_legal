import { NotaryFees } from "@/components/notary-fees";
import { PracticeHours } from "@/components/practice-hours";
import { FeeSummary } from "@/components/fee-summary";

import {
  LocalizedLink as Link,
  T,
  BengaliLink,
  LocalizedNav,
} from "@/components/language";

import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

import {
  services,
  practiceAreas,
  trafficServices,
  relatedTrafficTopics,
} from "@/lib/services";

import { ServiceList } from "@/components/service-list";
import { QuestionList } from "@/components/question-list";
import { siteConfig } from "@/lib/site-config";
import { PageFrame, ContactCTA } from "@/components/page-frame";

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
  const review = service.review;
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
      <div className="split">
        <div className="prose-sections">
          <section>
            <h2>
              <T>
                {isNotary ? "Your notary in Scarborough" : "About this service"}
              </T>
            </h2>
            <p>
              <T>{service.description}</T>
            </p>
          </section>
          {review && (
            <div lang="en" className="legal-review">
              <a className="underline" href={review.source.url}>
                Ontario e-Laws · {review.source.name}
              </a>
              {review.statute_section && (
                <span> · {review.statute_section}</span>
              )}
              {review.last_reviewed && (
                <p>
                  General information only — last reviewed{" "}
                  <time dateTime={review.last_reviewed}>
                    {review.last_reviewed}
                  </time>
                </p>
              )}
            </div>
          )}
          {service.sections.map((section) => (
            <section key={section.title}>
              <h2>
                <T>{section.title}</T>
              </h2>
              <ul>
                {section.items.map((item) => (
                  <li key={item}>
                    <T>{item}</T>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {service.group === "traffic" && (
            <section>
              <h2>
                <T>How FairAnchor may help</T>
              </h2>
              <p>
                <T>
                  We can review your records, explain your options and help
                  prepare documents. If you need representation, we’ll discuss
                  which proceedings we can attend and what the work would cost.
                </T>
              </p>
            </section>
          )}
          <section>
            <h2>
              <T>Common questions</T>
            </h2>
            <QuestionList questions={service.questions} />
            {isNotary && (
              <a
                className="text-link"
                href="https://www.ontario.ca/page/find-notary-public-or-commissioner-oaths-taking-affidavits"
              >
                <T>Ontario’s guide to notaries and commissioners</T>
              </a>
            )}
          </section>
          {!isNotary && (
            <section>
              <h2>
                <T>Before we begin</T>
              </h2>
              <p>
                <T>
                  We check whether we can take your matter and whether there’s a
                  conflict of interest. We agree on the work and fees with you
                  before we start.
                </T>
              </p>
              <p>
                <T>
                  Keep relevant notices, correspondence and dates available.
                  Call before sending sensitive documents.
                </T>
              </p>
              <Link className="text-link" href="/fees/">
                <T>Read about fees and additional costs →</T>
              </Link>
            </section>
          )}
          {isNotary ? (
            <NotaryFees />
          ) : (
            <details className="mt-6">
              <summary className="cursor-pointer font-semibold underline">
                <T>What are the fees?</T>
              </summary>
              <p>
                <FeeSummary />
              </p>
            </details>
          )}
          <p className="notice mt-6">
            <T>
              General information, not advice for your case. Outcomes are not
              guaranteed. Contacting FairAnchor does not extend a deadline or
              confirm representation.
            </T>
          </p>
        </div>
        <aside className="side-note">
          <LocalizedNav className="service-sidebar" aria-label="Other services">
            <h2>
              <T>Practice areas</T>
            </h2>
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
                    <T>{item.title}</T>
                  </Link>
                </li>
              ))}
            </ul>
          </LocalizedNav>
          {related.length > 0 && (
            <LocalizedNav
              className="service-sidebar"
              aria-label="Related traffic topics"
            >
              <h2>
                <T>Related traffic topics</T>
              </h2>
              <ul>
                {related.map((topic) => (
                  <li key={topic.slug}>
                    <Link prefetch={false} href={`/services/${topic.slug}/`}>
                      <T>{topic.title}</T>
                    </Link>
                  </li>
                ))}
              </ul>
            </LocalizedNav>
          )}
          {isNotary ? (
            <>
              <h2>
                <T>Arrange an appointment</T>
              </h2>
              {siteConfig.receivesClients && (
                <p>
                  <T bn={siteConfig.addressBn}>{siteConfig.address}</T>
                </p>
              )}
              <p>
                <PracticeHours />
                <T>.</T>
              </p>
              <Link className="text-link" href="/contact/">
                <T>More ways to contact us →</T>
              </Link>
            </>
          ) : (
            <>
              <h2>
                <T>Have a date coming up?</T>
              </h2>
              <p>
                <T>
                  Include the next deadline or appearance date in your brief
                  inquiry. Continue to follow the instructions on your
                  documents.
                </T>
              </p>
            </>
          )}
          <p>
            <BengaliLink className="text-link">বাংলায় সেবার তথ্য →</BengaliLink>
          </p>
        </aside>
      </div>
      {service.slug === "provincial-offences" && (
        <section className="section">
          <h2>
            <T>Traffic topics</T>
          </h2>
          <ServiceList items={trafficServices} />
        </section>
      )}
      <ContactCTA />
    </PageFrame>
  );
}
