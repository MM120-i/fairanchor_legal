import { pageMetadata } from "@/lib/seo";
import { PageFrame, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Frequently asked questions",
  "Answers about email contact, fees and the proposed FairAnchor process.",
  "/faqs/",
);

const questions = [
  [
    "Does sending an email make me a client?",
    "No. Scope, conflicts and the terms of an engagement must be reviewed before representation is agreed.",
  ],
  [
    "Is the first consultation free?",
    "[Consultation pricing pending approval.] We are not advertising a free consultation.",
  ],
  [
    "Can I send documents through this website?",
    "No. This website has no upload feature. Ask the practitioner about an appropriate way to share documents.",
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
    "How do I contact the practice?",
    "The Contact page includes an inquiry form preview and email information. The form does not send messages yet. There is no online booking system.",
  ],
];

export default function Page() {
  return (
    <PageFrame
      eyebrow="FAQs"
      title="Frequently asked questions"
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
