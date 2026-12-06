import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = {
  title: "How it works",
  description:
    "Understand the proposed steps before you decide whether to proceed.",
};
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
            Begin with contact information and a short outline. Do not send
            identification, evidence or confidential documents through the
            preliminary form.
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
