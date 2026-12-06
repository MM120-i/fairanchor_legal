import { PageFrame, ContactCTA } from "@/components/page-frame";
export const metadata = {
  title: "Frequently asked questions",
  description:
    "Answers about preliminary inquiries, fees and the proposed FairAnchor process.",
};
const questions = [
  [
    "Does sending an inquiry make me a client?",
    "No. Scope, conflicts and the terms of an engagement must be reviewed before representation is agreed.",
  ],
  [
    "Is the first consultation free?",
    "[Consultation pricing pending approval.] We are not advertising a free consultation.",
  ],
  [
    "Can I send documents through this website?",
    "No. The preliminary form has no upload feature. Do not send identification or confidential case documents.",
  ],
  [
    "Which areas will the practice serve?",
    "Scarborough and Toronto are the proposed starting areas. [Appointment and office arrangements pending.]",
  ],
  [
    "Can you guarantee an outcome?",
    "No outcome is guaranteed. Any advice must follow an assessment of the individual circumstances.",
  ],
  [
    "Can I submit a real inquiry now?",
    "Not yet. This preview accepts fictional test submissions only. Business information and live delivery are still being finalized.",
  ],
];
export default function Page() {
  return (
    <PageFrame
      eyebrow="FAQs"
      title="A little clarity, before we begin."
      intro="Answers to common questions about the proposed practice and this development preview."
    >
      <div className="faq-list">
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
