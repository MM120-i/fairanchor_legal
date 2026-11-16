import { Button, ButtonLink, Container } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";

const principles = [
  {
    number: "01",
    title: "Clear information",
    description:
      "Readable text, helpful headings, and room for the important details.",
  },
  {
    number: "02",
    title: "Thoughtful structure",
    description:
      "Consistent navigation and familiar patterns across every page.",
  },
  {
    number: "03",
    title: "Accessible by design",
    description:
      "Layouts and controls built with mobile and keyboard users in mind.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="section" aria-labelledby="preview-title">
        <Container className="grid items-start gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="eyebrow mb-6">FairAnchor / Website foundation</p>

            <h1 id="preview-title" className="max-w-3xl">
              A clear beginning.
              <br />A considered approach.
            </h1>
            <p className="mt-7 max-w-xl text-lg text-muted">
              This is the first design preview for FairAnchor. We’re
              establishing the typography, colours, and layout before adding
              approved practice information.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="#design">Explore the design</ButtonLink>
              <ButtonLink href="#components" variant="secondary">
                View components
              </ButtonLink>
            </div>
          </div>
          <aside className="border-t-4 border-gold bg-white p-8">
            <p className="eyebrow">Development notes</p>
            <h2 className="mt-4 text-3xl">The foundation comes first.</h2>
            <dl className="mt-8 space-y-6">
              <div>
                <dt className="text-sm font-semibold text-navy">
                  Planned coverage
                </dt>
                <dd className="mt-1 text-muted">
                  {siteConfig.serviceArea.join(" / ")}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-navy">
                  Current stage
                </dt>
                <dd className="mt-1 text-muted">
                  Design system and shared layout
                </dd>
              </div>
              <div>
                <dt className="text-sm font-semibold text-navy">Inquiries</dt>
                <dd className="mt-1 text-muted">
                  Not available in this preview
                </dd>
              </div>
            </dl>
          </aside>
        </Container>
      </section>
      <section
        id="design"
        className="section scroll-mt-8 border-y border-line bg-white"
        aria-labelledby="design-title"
      >
        <Container>
          <p className="eyebrow">Design principles</p>
          <h2 id="design-title" className="mt-4 max-w-xl">
            Professional, approachable, and easy to read.
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {principles.map((principle) => (
              <article
                key={principle.number}
                className="border-t-2 border-gold pt-6"
              >
                <p className="text-sm font-semibold text-muted">
                  {principle.number}
                </p>
                <h3 className="mt-3">{principle.title}</h3>
                <p className="mt-4 text-muted">{principle.description}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>
      <section
        id="components"
        className="section scroll-mt-8"
        aria-labelledby="components-title"
      >
        <Container>
          <p className="eyebrow">Component preview</p>
          <h2 id="components-title" className="mt-4">
            Small pieces, used consistently.
          </h2>
          <p className="mt-5 max-w-2xl text-muted">
            Links move you to another location. Buttons perform an action. The
            example button below is disabled because there is no inquiry form
            yet.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink href="#preview-title">Back to introduction</ButtonLink>
            <ButtonLink href="#design" variant="secondary">
              Review design principles
            </ButtonLink>
            <Button disabled>Inquiry form — later lesson</Button>
          </div>
        </Container>
      </section>
    </>
  );
}
