import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";
export const metadata = {
  title: "Privacy",
  description:
    "Draft privacy notice. This is not an approved policy for collecting real client information.",
};
export default function Page() {
  return (
    <PageFrame
      eyebrow="Privacy"
      title="Your information deserves care."
      intro="Draft privacy notice. This is not an approved policy for collecting real client information."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>Current preview</h2>
          <p>
            This preview is for fictional test inquiries only. Test submissions
            are stored by the development API and delivered to a mock system. Do
            not enter real names, contact details, deadlines or case
            information.
          </p>
        </section>
        <section>
          <h2>Development retention</h2>
          <p>
            Fictional records are eligible for deletion after seven days using
            the local cleanup command. Cleanup is not yet scheduled
            automatically. No marketing analytics are installed.
          </p>
        </section>
        <section>
          <h2>Before real inquiries open</h2>
          <p>
            [Privacy contact, collection purposes, access roles, processing
            locations, service providers, client retention periods,
            deletion/export procedures and rights-request process pending
            approval.]
          </p>
        </section>
        <section>
          <h2>Confidential documents</h2>
          <p>
            There is no upload facility in this phase. Do not send identity
            documents, court files or other sensitive material through this
            form.
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
