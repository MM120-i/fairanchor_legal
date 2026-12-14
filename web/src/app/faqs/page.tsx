import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Frequently asked questions",
  "Answers about FairAnchor’s services, fees and getting in touch.",
  "/faqs/",
);

const questions = [
  [
    "What kinds of matters does FairAnchor handle?",
    "FairAnchor handles traffic tickets and provincial offences, eligible Small Claims Court disputes, and residential Landlord and Tenant Board matters. You can also ask about notary services and affidavits.",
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
    "We offer hourly billing or a flat fee agreed in advance. See Fees & consultations for rates and separate costs, including applicable taxes and expenses.",
  ],
  [
    "Is the first consultation free?",
    `Yes. Your first ${siteConfig.consultationMinutes} minutes are free, with no obligation to proceed. Meet in person by appointment, by phone or virtually.`,
  ],
  [
    "Can I discuss my matter in Bengali?",
    "Yes. All services are available in English and Bengali.",
  ],
  [
    "Can I upload documents or book online?",
    "There are no document uploads or online bookings. Ask the practitioner about a suitable way to share documents.",
  ],
  [
    "Does the contact form send my inquiry?",
    "Not yet. This development preview checks fictional entries in your browser only. It does not send or save inquiries. Call, text or email us directly using the Contact page.",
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
