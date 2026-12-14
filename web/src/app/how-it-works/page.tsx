import Link from "next/link";
import { StockPhoto } from "@/components/stock-photo";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Your first consultation and next steps",
  "Start with a free 15-minute consultation in person, by phone or online. There’s no obligation to proceed.",
  "/how-it-works/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="How it works"
      title="How your first consultation works"
      intro="Start with a free 15-minute consultation in person, by phone or online. There’s no obligation to proceed."
    >
      <DraftNotice />
      <div className="process-with-photo">
        <div className="prose-sections">
          <section>
            <h2>1. Share the basics</h2>
            <p>
              Share the type of matter, the notice or document received, and any
              upcoming deadline. Avoid sending identification, evidence or
              confidential documents before arrangements have been agreed with
              the practitioner.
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
            <h2>3. Agree on scope and fees</h2>
            <p>
              If the matter can be accepted, the proposed work, fees, taxes,
              additional costs and responsibilities are explained before you
              agree.{" "}
              <Link className="underline" href="/fees/">
                Compare hourly and flat fees
              </Link>
              .
            </p>
          </section>
          <section>
            <h2>4. Preparation and updates</h2>
            <p>
              After an engagement is agreed, work may include reviewing records,
              preparing documents and representation within the agreed scope.
              You are kept informed about material developments and next steps.
            </p>
          </section>
        </div>
        <StockPhoto photo="meeting" />
      </div>
      <p className="notice">
        An inquiry does not confirm representation or extend a deadline.
        Continue to follow the dates and instructions on your documents.
      </p>
      <ContactCTA />
    </PageFrame>
  );
}
