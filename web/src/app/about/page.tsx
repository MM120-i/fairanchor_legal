import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = pageMetadata(
  "About FairAnchor",
  "A practice taking shape around careful listening and clear communication.",
  "/about/",
);
export default function Page() {
  return (
    <PageFrame
      eyebrow="About FairAnchor"
      title="A personal approach to a serious matter."
      intro="A practice taking shape around careful listening and clear communication."
    >
      <DraftNotice />
      <div
        className="portrait-placeholder"
        role="img"
        aria-label="Practitioner portrait pending"
      >
        Portrait to follow
        <br />
        <small>[Approved photograph pending]</small>
      </div>
      <div className="prose-sections">
        <section>
          <h2>Meet the practitioner</h2>
          <p>
            [Practitioner biography, verified professional designation and
            licence details pending approval.]
          </p>
        </section>
        <section>
          <h2>The principle behind FairAnchor</h2>
          <p>
            We talk to the client, not at the client. The proposed practice
            approach is to explain the process clearly, discuss expectations and
            agree on the scope of work before proceeding.
          </p>
        </section>
        <section>
          <h2>Rooted in the community</h2>
          <p>
            Scarborough and Toronto are the proposed initial service areas.
            [Office location, appointment arrangements and language availability
            pending confirmation.]
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
