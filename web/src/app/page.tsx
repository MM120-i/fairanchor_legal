import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { ContactCTA } from "@/components/page-frame";
import { ServiceCarousel } from "@/components/service-carousel";
import { practiceAreas } from "@/lib/services";
import { StockPhoto } from "@/components/stock-photo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Paralegal services in Scarborough & Toronto",
  "Find FairAnchor’s service information, learn about the practice and see how to get in touch.",
  "/",
);

const quickLinks = [
  [
    "/how-it-works/",
    "How it works",
    "Understand the steps before getting started.",
  ],
  [
    "/fees/",
    "Fees & consultations",
    "Find information about costs and consultations.",
  ],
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
            <p className="eyebrow">
              {siteConfig.serviceArea.join(" & ")} · Paralegal services
            </p>
            <h1>
              Clear guidance.
              <br />
              <em>Practical next steps.</em>
            </h1>
            <p className="lead">
              Paralegal services for traffic tickets, small claims disputes, and
              landlord and tenant matters in Scarborough and Toronto.
            </p>
            <div className="hero-actions">
              <ButtonLink href="#services">
                Find your service <span aria-hidden="true">↓</span>
              </ButtonLink>
              <ButtonLink href="/contact/" variant="secondary">
                Contact us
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
            <p>
              Choose a topic below to learn more. The service list is awaiting
              practitioner approval.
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
            Don’t see your situation listed?{" "}
            <Link href="/contact/">
              Contact us to ask about the practice’s scope.
            </Link>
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
