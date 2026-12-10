import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = pageMetadata(
  "Fees",
  "The fee schedule is awaiting approval. No prices or free-consultation offer are published in this preview.",
  "/fees/",
);
export default function Page() {
  return (
    <PageFrame
      eyebrow="Fees"
      title="Clarity before commitment."
      intro="The fee schedule is awaiting approval. No prices or free-consultation offer are published in this preview."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>Consultations</h2>
          <p>[Consultation fee and duration pending.]</p>
        </section>
        <section>
          <h2>Representation</h2>
          <p>
            [Approved fee structure pending.] A written quote should identify
            the work included and any exclusions before an engagement is agreed.
          </p>
        </section>
        <section>
          <h2>Additional costs</h2>
          <p>
            [Tax treatment, disbursements, payment terms and cancellation policy
            pending approval.] Ask what the total estimate includes and what
            could change it.
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
