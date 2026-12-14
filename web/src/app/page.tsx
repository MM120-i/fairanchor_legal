import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { ContactCTA } from "@/components/page-frame";
import { ServiceCarousel } from "@/components/service-carousel";
import { practiceAreas } from "@/lib/services";
import { StockPhoto } from "@/components/stock-photo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Scarborough Paralegal & Notary Services",
  "FairAnchor serves Toronto and the GTA in English and Bengali. Ask about traffic tickets, small claims, tenancy disputes and notary services.",
  "/",
);

const quickLinks = [
  [
    "/how-it-works/",
    "How it works",
    "Understand the steps before getting started.",
  ],
  ["/fees/", "Fees & consultations", "Free 15-minute initial consultation."],
  [
    "/faqs/",
    "Common questions",
    "Find answers to questions about the practice.",
  ],
];

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <Container className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Serving Toronto &amp; the GTA</p>
            <h1>
              Paralegal &amp; notary services <em>in Scarborough</em>
            </h1>
            <p className="lead">
              Get help with traffic tickets, small claims and landlord and
              tenant disputes. All services are available in{" "}
              {siteConfig.languages}.
            </p>
            <div className="hero-actions">
              <ButtonLink href="#services">
                Find your service <span aria-hidden="true">↓</span>
              </ButtonLink>
              <ButtonLink href="/contact/" variant="secondary">
                Free consultation
              </ButtonLink>
            </div>
          </div>
          <StockPhoto photo="handshake" eager />
        </Container>
      </section>
      <div className="quick-links-band">
        <Container>
          <nav className="quick-links" aria-label="Helpful information">
            {quickLinks.map(([href, title, description]) => (
              <Link href={href} key={href}>
                <div>
                  <strong>{title}</strong>
                  <span>{description}</span>
                </div>
                <span className="quick-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </nav>
        </Container>
      </div>
      <section
        className="section services-section"
        id="services"
        aria-labelledby="services-title"
      >
        <Container>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Our services</p>
              <h2 id="services-title">Find the service you need.</h2>
            </div>
            <p>Choose a practice area to see how we can help.</p>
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
                  Notary services and affidavits
                </Link>
                {" · "}
              </>
            )}
            <Link href="/services/">Browse all services</Link>
          </p>
        </Container>
      </section>
      <section className="section about-band">
        <Container className="about-preview">
          <StockPhoto photo="meeting" />
          <div>
            <p className="eyebrow">About FairAnchor</p>
            <h2>
              A personal approach.
              <br />A clear conversation.
            </h2>
            <p className="lead">
              We listen to your concerns, explain your options, and discuss the
              work and fees before you decide how to proceed.
            </p>
            <p>
              Meet Syed Monzur Ali and learn about the approach behind
              FairAnchor.
            </p>
            <Link className="text-link" href="/about/">
              About the practice <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Container>
      </section>
      <section className="section">
        <Container>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Getting started</p>
              <h2>What happens next?</h2>
            </div>
            <Link className="text-link" href="/how-it-works/">
              Read the full process <span aria-hidden="true">→</span>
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
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <ContactCTA />
        </Container>
      </section>
    </>
  );
}
