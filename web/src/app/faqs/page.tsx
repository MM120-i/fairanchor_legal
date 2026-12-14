import Link from "next/link";
import { QuestionList } from "@/components/question-list";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Paralegal services and consultation FAQs",
  "Find answers about the free initial consultation, English and Bengali services, fees, documents and contacting FairAnchor.",
  "/faqs/",
);

const questions = [
  [
    "What kinds of matters does FairAnchor handle?",
    <>
      We help with traffic tickets and provincial offences, Small Claims Court
      disputes and residential tenancy matters.{" "}
      {siteConfig.notary &&
        "We also offer notary appointments and help with affidavits. "}
      <Link href="/services/" className="underline">
        Explore our services
      </Link>{" "}
      to find the topic closest to your situation.
    </>,
  ],
  [
    "Where is the Scarborough office? Can I walk in?",
    <>
      Our office is at {siteConfig.address}. Visits are by appointment only.{" "}
      <Link className="underline" href="/contact/#office">
        Get directions and appointment details
      </Link>
      .
    </>,
  ],
  [
    "Can I speak with a paralegal without travelling to Scarborough?",
    <>
      Yes. FairAnchor offers phone and virtual consultations for clients in
      Toronto and the Greater Toronto Area. Call{" "}
      <a className="underline" href={`tel:${siteConfig.phoneNumber}`}>
        {siteConfig.phone}
      </a>{" "}
      to arrange a time. For document services, check whether you need to attend
      in person.
    </>,
  ],
  [
    "Does contacting FairAnchor make me a client?",
    "No. We first check whether we can help, whether we have time and whether there’s a conflict of interest. We confirm the work and fees with you before we agree to act.",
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
    <>
      Our hourly rate is {siteConfig.hourlyRate}. You can also ask for a flat
      fee agreed in advance.{" "}
      <Link href="/fees/" className="underline">
        See rates, taxes and additional costs
      </Link>
      .
    </>,
  ],
  [
    "Is the first consultation free?",
    `Yes. Your first ${siteConfig.consultationMinutes} minutes are free, with no obligation to proceed. Meet in person by appointment, by phone or virtually.`,
  ],
  [
    "Can I discuss my matter in Bengali?",
    <>
      Yes. All services are available in English and Bengali.{" "}
      <Link href="/bengali/" className="underline" lang="bn">
        বাংলায় সেবা ও যোগাযোগের তথ্য দেখুন
      </Link>
      .
    </>,
  ],
  [
    "Can I upload documents or book online?",
    "There are no document uploads or online bookings. Ask the practitioner about a suitable way to share documents.",
  ],
] as const;

const serviceQuestions = [
  [
    "Where do I start with a traffic ticket?",
    <>
      Check the charge, where the ticket was issued and the next date on it.{" "}
      <Link className="underline" href="/services/provincial-offences/">
        Find your traffic topic
      </Link>{" "}
      to see what to have ready. Contacting us does not extend a deadline.
    </>,
  ],
  [
    "Can you help if someone is suing me?",
    <>
      We can review a claim against you and discuss a defence in an eligible{" "}
      <Link className="underline" href="/services/small-claims/">
        Small Claims Court matter
      </Link>
      . Tell us when you received the claim.
    </>,
  ],
  [
    "Do you help both tenants and landlords?",
    <>
      Yes. We assist tenants and landlords with{" "}
      <Link className="underline" href="/services/landlord-tenant/">
        residential tenancy disputes
      </Link>
      , including repairs, rent arrears and eviction notices. Tell us which side
      you’re on and whether a hearing is scheduled.
    </>,
  ],
  ...(siteConfig.notary
    ? [
        [
          "Can I walk in to have a document notarized?",
          <>
            Visits are by appointment only. Call with the document name and any
            instructions you received.{" "}
            <Link href="/services/notary/" className="underline">
              See how to prepare for a notary appointment
            </Link>
            .
          </>,
        ] as const,
      ]
    : []),
] as const;

export default function Page() {
  return (
    <PageFrame
      eyebrow="FAQs"
      title="Frequently asked questions"
      intro="A few useful answers before you get in touch."
    >
      <DraftNotice />
      <section>
        <h2>Consultations, fees and getting in touch</h2>
        <QuestionList questions={questions} />
        {!siteConfig.isPublic && (
          <p className="notice mt-6">
            The preview form does not send or save inquiries.{" "}
            <Link href="/contact/" className="underline">
              Call, text or email us directly.
            </Link>
          </p>
        )}
      </section>
      <section className="mt-10">
        <h2>Questions about our services</h2>
        <QuestionList questions={serviceQuestions} />
      </section>
      <ContactCTA />
    </PageFrame>
  );
}
