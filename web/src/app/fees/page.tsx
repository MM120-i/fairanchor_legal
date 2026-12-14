import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Fees & consultations",
  "Understand the proposed work and costs before deciding whether to proceed.",
  "/fees/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Fees & consultations"
      title="Fees & consultations"
      intro="Understand the proposed work and costs before deciding whether to proceed."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>Clear fees, agreed in advance</h2>
          <p>
            The fee arrangement should explain what work is included, any
            exclusions, and when payment is due. Fees relate to the services
            provided; no outcome is guaranteed.
          </p>
        </section>
        <section>
          <h2>Ways fees may be arranged</h2>
          <p>
            The draft proposes hourly fees, a fixed fee for a defined task, or
            fees agreed for separate stages of a matter. [Available
            arrangements, rates and billing increments awaiting confirmation.]
          </p>
        </section>
        <section>
          <h2>Additional costs</h2>
          <p>
            Taxes and agreed expenses may be additional. Expenses paid on your
            behalf, called disbursements, may include filing charges,
            transcripts or courier costs. Your agreement should make these
            amounts clear.
          </p>
        </section>
        <section>
          <h2>Changes and billing</h2>
          <p>
            If additional work may change the estimate, the scope and revised
            costs should be discussed before proceeding. Statements should
            distinguish professional fees, expenses and taxes.
          </p>
        </section>
        <section>
          <h2>Consultations and financial hardship</h2>
          <p>
            [Consultation fee and duration awaiting confirmation.] Reduced-fee
            or free services are proposed for consideration case by case, but
            availability and eligibility have not been confirmed. No free
            consultation or reduced-fee arrangement is currently advertised in
            this preview.
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
