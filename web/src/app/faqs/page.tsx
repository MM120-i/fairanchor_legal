import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Frequently asked questions",
  "Answers about FairAnchor’s proposed services, fees and getting in touch.",
  "/faqs/",
);

const questions = [
  [
    "What kinds of matters does FairAnchor handle?",
    "The proposed practice covers traffic tickets and provincial offences, eligible Small Claims Court disputes, and residential Landlord and Tenant Board matters. The practitioner checks whether each matter can be accepted.",
  ],
  [
    "Does contacting FairAnchor make me a client?",
    "No. The practice must review the matter and agree to act under an accepted engagement. Sending an inquiry does not confirm representation.",
  ],
  [
    "What should I include in my first inquiry?",
    "Give your name, a safe contact email, the type of matter and any upcoming deadline or appearance date. Keep the summary brief and leave out identification numbers and sensitive documents.",
  ],
  [
    "Can you guarantee an outcome?",
    "No. Every matter depends on its facts, the applicable law and the relevant process. No dismissal, settlement or other result is guaranteed.",
  ],
  [
    "How are fees calculated?",
    "Hourly, fixed and stage-based arrangements are proposed. The available arrangement, work included, taxes and expenses must be confirmed before an engagement. See Fees for details.",
  ],
  [
    "Is the first consultation free?",
    "Consultation pricing and duration are awaiting confirmation. This preview does not advertise a free consultation.",
  ],
  [
    "Can I upload documents or book online?",
    "There are no document uploads or online bookings. Ask the practitioner about a suitable way to share documents once contact arrangements are available.",
  ],
  [
    "Does the contact form send my inquiry?",
    "Not yet. This development preview checks fictional entries in your browser only. It does not send or save inquiries. The Contact page will show the confirmed contact methods when available.",
  ],
];

export default function Page() {
  return (
    <PageFrame
      eyebrow="FAQs"
      title="Frequently asked questions"
      intro="A few useful answers before you get in touch."
    >
      <DraftNotice />
      <div className="faq-list">
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
