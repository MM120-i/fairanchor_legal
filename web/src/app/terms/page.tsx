import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = {
  title: "Website terms",
  description: "Draft website terms awaiting practitioner review.",
};
export default function Page() {
  return (
    <PageFrame
      eyebrow="Website terms"
      title="Clear boundaries from the start."
      intro="Draft website terms awaiting practitioner review."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>Information, not individual advice</h2>
          <p>
            The pages provide general information about the proposed practice.
            They do not assess your circumstances or recommend a legal strategy.
          </p>
        </section>
        <section>
          <h2>No automatic engagement</h2>
          <p>
            Visiting this website or submitting a preliminary inquiry does not
            create a paralegal-client relationship. Representation requires an
            agreed engagement.
          </p>
        </section>
        <section>
          <h2>No guarantees</h2>
          <p>
            No result, response time or case outcome is promised by this
            preview.
          </p>
        </section>
        <section>
          <h2>Policies awaiting confirmation</h2>
          <p>
            [Approved website operator details, terms contact, engagement
            conditions and review date pending.] This preview is not an
            operational legal-service intake channel.
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
