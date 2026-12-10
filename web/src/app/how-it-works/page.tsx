import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = pageMetadata(
  "How it works",
  "Understand the proposed steps before you decide whether to proceed.",
  "/how-it-works/",
);
export default function Page() {
  return (
    <PageFrame
      eyebrow="How it works"
      title="A clear process, from the first question."
      intro="Understand the proposed steps before you decide whether to proceed."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>1. Share the basics</h2>
          <p>
            Start with a brief email asking about services and availability.
            Avoid sending identification, evidence or confidential documents
            before arrangements have been agreed with the practitioner.
          </p>
        </section>
        <section>
          <h2>2. Initial review</h2>
          <p>
            The practitioner reviews scope, availability and potential
            conflicts. An inquiry does not automatically become an accepted
            matter.
          </p>
        </section>
        <section>
          <h2>3. Discuss the fit</h2>
          <p>
            If appropriate, a consultation can be arranged. [Consultation
            duration, fee and booking arrangements pending approval.]
          </p>
        </section>
        <section>
          <h2>4. Agree in writing</h2>
          <p>
            The scope, fees and responsibilities are confirmed before
            representation begins. No outcome is guaranteed.
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
