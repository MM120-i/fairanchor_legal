import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ButtonLink, Container } from "@/components/ui";
import { ContactCTA } from "@/components/page-frame";
import { services } from "@/lib/services";
export const metadata = pageMetadata(
  "Paralegal services in Scarborough & Toronto",
  "FairAnchor: a thoughtful approach to traffic and provincial offences matters. Preview awaiting approval.",
  "/",
);
export default function Home() {
  return (
    <>
      <section className="home-hero">
        <Container className="hero-grid">
          <div>
            <p className="eyebrow">
              Scarborough & Toronto / Paralegal services
            </p>
            <h1>
              A steady hand.
              <br />
              <em>A clearer path.</em>
            </h1>
            <p className="lead">
              Legal questions can feel overwhelming. FairAnchor is being built
              around a simple principle: we talk to you, not at you.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <ButtonLink href="/contact">Contact FairAnchor ↗</ButtonLink>
              <ButtonLink href="/services" variant="secondary">
                Explore our services
              </ButtonLink>
            </div>
            <p className="text-sm text-muted mt-5">
              Draft website · Business details awaiting confirmation
            </p>
          </div>
          <aside className="hero-note">
            <span className="editorial-number" aria-hidden="true">
              FA.
            </span>
            <div>
              <p className="eyebrow">The FairAnchor approach</p>
              <h2>
                Listen carefully.
                <br />
                Prepare thoughtfully.
                <br />
                Communicate clearly.
              </h2>
              <p>From the first question to the next step, clarity matters.</p>
            </div>
            <span className="gold-rule" />
          </aside>
        </Container>
      </section>
      <section className="trust-strip">
        <Container>
          <span>Personal attention</span>
          <span>Clear communication</span>
          <span>Considered preparation</span>
        </Container>
      </section>
      <section className="section">
        <Container>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Areas of focus</p>
              <h2>
                Help begins with understanding
                <br />
                your situation.
              </h2>
            </div>
            <p>
              Explore the proposed practice areas below. Every inquiry is
              reviewed for scope before representation is discussed.
            </p>
          </div>
          <div className="service-grid">
            {services.map((s, i) => (
              <Link
                className="service-card"
                key={s.slug}
                href={`/services/${s.slug}`}
              >
                <span className="eyebrow">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.intro}</p>
                <span className="card-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
      <section className="section bg-white border-y border-line">
        <Container className="split">
          <div>
            <p className="eyebrow">A practice built around people</p>
            <h2>
              You deserve to understand
              <br />
              what comes next.
            </h2>
          </div>
          <div>
            <p className="lead">
              A question should be met with a clear explanation. Our proposed
              approach puts listening, preparation and straightforward
              communication first.
            </p>
            <Link className="text-link" href="/about">
              Meet FairAnchor →
            </Link>
          </div>
        </Container>
      </section>
      <section className="section">
        <Container>
          <p className="eyebrow">How it works</p>
          <h2 className="mt-4">One step at a time.</h2>
          <ol className="steps">
            {[
              [
                "Tell us the basics",
                "A brief email can start the conversation.",
              ],
              [
                "A personal review",
                "Scope and conflicts are reviewed before moving forward.",
              ],
              [
                "Agree on the next step",
                "Services and fees are discussed before any engagement.",
              ],
            ].map(([title, body], i) => (
              <li key={title}>
                <span>0{i + 1}</span>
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
