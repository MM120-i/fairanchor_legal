import { T } from "@/components/language";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { ContactCTA } from "@/components/page-frame";
import { ServiceCarousel } from "@/components/service-carousel";
import { WebsiteData } from "@/components/business-data";
import { Highlights } from "@/components/highlights";
import { practiceAreas } from "@/lib/services";
import { StockPhoto } from "@/components/stock-photo";
import { PractitionerPortrait } from "@/components/practitioner-portrait";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Scarborough Paralegal & Notary Services",
  "FairAnchor serves Toronto and the GTA in English and Bengali. Ask about traffic tickets, small claims, tenancy disputes and notary services.",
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
              <T>Serving Toronto &amp; the GTA</T>
            </p>
            <h1>
              <T>Paralegal &amp; notary services</T>{" "}
              <em>
                <T>in Scarborough</T>
              </em>
            </h1>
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
              <ButtonLink href="/contact/" variant="secondary">
                <T>Free consultation</T>
              </ButtonLink>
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
            items={practiceAreas
              .filter(({ group }) => group === "practice")
              .map(({ slug, title, intro }) => ({
                slug,
                title,
                intro,
              }))}
          />
          <p className="section-footnote">
            {siteConfig.notary && (
              <>
                <Link href="/services/notary/">
                  <T>Notary services and affidavits</T>
                </Link>{" "}
                <T>·</T>{" "}
              </>
            )}
            <Link href="/services/">
              <T>Browse all services</T>
            </Link>
          </p>
        </Container>
      </section>
      <section className="section about-band">
        <Container className="about-preview">
          <PractitionerPortrait />
          <div>
            <p className="eyebrow">
              <T>About FairAnchor</T>
            </p>
            <h2>
              <T>Meet Syed Monzur Ali, MBA</T>
            </h2>
            <p className="lead">
              <T>Syed is a licensed paralegal</T>
              <T>{siteConfig.notary && " and notary public"}</T>
              <T>
                {
                  " serving Toronto and the Greater Toronto Area from Scarborough."
                }
              </T>
            </p>
            <p>
              <T>Meet by phone, online or by appointment at our</T>{" "}
              <Link className="underline" href="/contact/#office">
                <T>Danforth Avenue office</T>
              </Link>
              <T>. Consultations are available in</T>{" "}
              <T>{siteConfig.languages}</T>
              <T>.</T>
            </p>
            <Link className="text-link" href="/about/">
              <T>About the practice</T> <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>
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
              <T>Read the full process</T> <span aria-hidden="true">→</span>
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
