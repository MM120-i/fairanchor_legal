import { ConsultationLink } from "@/components/consultation";
import { Tagline } from "@/components/tagline";
import { LocalizedLink as Link, T } from "@/components/language";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { ContactCTA } from "@/components/page-frame";
import { ServiceCarousel } from "@/components/service-carousel";
import { WebsiteData } from "@/components/business-data";
import { Highlights } from "@/components/highlights";
import { practiceAreas } from "@/lib/services";
import { StockPhoto } from "@/components/stock-photo";
import { AboutPreview } from "@/components/about-preview";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Paralegal and notary services in Scarborough",
  "Get help with traffic tickets, small claims, tenancy disputes and notary services in Scarborough and Toronto. Speak with us in English or Bengali.",
  "/",
);

export default function Home() {
  return (
    <>
      <WebsiteData />
      <section className="home-hero photo-hero">
        <StockPhoto photo="toronto" banner eager />
        <Container>
          <div className="hero-copy">
            <p className="eyebrow">
              <T>{siteConfig.serviceAreaStatement}</T>
            </p>
            <h1>
              <T>Paralegal &amp; notary services</T>{" "}
              <em>
                <T>in Scarborough</T>
              </em>
            </h1>
            <Tagline text={siteConfig.tagline} />
            <p className="lead">
              <T>
                {
                  "Get help with traffic tickets, small claims and landlord and tenant disputes. All services are available in"
                }
              </T>{" "}
              <T>{siteConfig.languages}</T>
              <T>.</T>
            </p>
            <div className="hero-actions">
              <ButtonLink href="#services">
                <T>Find your service</T> <span aria-hidden="true">↓</span>
              </ButtonLink>
              <ConsultationLink variant="secondary" />
            </div>
          </div>
        </Container>
      </section>
      <Highlights page="home" />
      <section
        className="section services-section"
        id="services"
        aria-labelledby="services-title"
      >
        <Container>
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <T>Our services</T>
              </p>
              <h2 id="services-title">
                <T>Find the service you need.</T>
              </h2>
            </div>
            <p>
              <T>Choose a practice area to see how we can help.</T>
            </p>
          </div>
          <ServiceCarousel
            items={practiceAreas.map(({ slug, title, intro }) => ({
              slug,
              title,
              intro,
            }))}
          />
          <p className="section-footnote">
            <Link href="/services/">
              <T>Browse all services</T>
            </Link>
          </p>
        </Container>
      </section>
      <AboutPreview />
      <section className="section">
        <Container>
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <T>Getting started</T>
              </p>
              <h2>
                <T>What happens next?</T>
              </h2>
            </div>
            <Link className="text-link" href="/how-it-works/">
              <T>How the consultation works</T>{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ol className="steps">
            {[
              [
                "Get in touch",
                "Share the type of matter and any upcoming date. Keep sensitive details out of your first message.",
              ],
              [
                "Discuss your situation",
                "The practitioner reviews whether the matter is suitable.",
              ],
              [
                "Agree on the next step",
                "Scope and fees are discussed before any engagement.",
              ],
            ].map(([title, body], index) => (
              <li key={title}>
                <span>{index + 1}</span>
                <h3>
                  <T>{title}</T>
                </h3>
                <p>
                  <T>{body}</T>
                </p>
              </li>
            ))}
          </ol>
          <ContactCTA />
        </Container>
      </section>
    </>
  );
}
