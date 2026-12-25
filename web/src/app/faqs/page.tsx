import { T, BengaliLink } from "@/components/language";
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
      <T>
        We help with traffic tickets and provincial offences, Small Claims Court
        disputes and residential tenancy matters.
      </T>{" "}
      <T>
        {siteConfig.notary &&
          "We also offer notary appointments and help with affidavits. "}
      </T>
      <Link href="/services/" className="underline">
        <T>Explore our services</T>
      </Link>{" "}
      <T>to find the topic closest to your situation.</T>
    </>,
  ],
  [
    "Where is the Scarborough office? Can I walk in?",
    <>
      <T>Our office is at</T> <T>{siteConfig.address}</T>
      <T>. Visits are by appointment only.</T>{" "}
      <Link className="underline" href="/contact/#office">
        <T>Get directions and appointment details</T>
      </Link>
      <T>.</T>
    </>,
  ],
  [
    "Can I speak with a paralegal without travelling to Scarborough?",
    <>
      <T>
        Yes. FairAnchor offers phone and virtual consultations for clients in
        Toronto and the Greater Toronto Area. Call
      </T>{" "}
      <a className="underline" href={`tel:${siteConfig.phoneNumber}`}>
        {siteConfig.phone}
      </a>{" "}
      <T>
        to arrange a time. For document services, check whether you need to
        attend in person.
      </T>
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
      <T>Our hourly rate is</T> {siteConfig.hourlyRate}
      <T>. You can also ask for a flat fee agreed in advance.</T>{" "}
      <Link href="/fees/" className="underline">
        <T>See rates, taxes and additional costs</T>
      </Link>
      <T>.</T>
    </>,
  ],
  [
    "Is the first consultation free?",
    `Yes. Your first ${siteConfig.consultationMinutes} minutes are free, with no obligation to proceed. Meet in person by appointment, by phone or virtually.`,
  ],
  [
    "Can I discuss my matter in Bengali?",
    <>
      <T>Yes. All services are available in English and Bengali.</T>{" "}
      <BengaliLink className="underline">
        বাংলায় সেবা ও যোগাযোগের তথ্য দেখুন
      </BengaliLink>
      <T>.</T>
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
      <T>
        Check the charge, where the ticket was issued and the next date on it.
      </T>{" "}
      <Link className="underline" href="/services/provincial-offences/">
        <T>Find your traffic topic</T>
      </Link>{" "}
      <T>
        to see what to have ready. Contacting us does not extend a deadline.
      </T>
    </>,
  ],
  [
    "Can you help if someone is suing me?",
    <>
      <T>
        We can review a claim against you and discuss a defence in an eligible
      </T>{" "}
      <Link className="underline" href="/services/small-claims/">
        <T>Small Claims Court matter</T>
      </Link>
      <T>. Tell us when you received the claim.</T>
    </>,
  ],
  [
    "Do you help both tenants and landlords?",
    <>
      <T>Yes. We assist tenants and landlords with</T>{" "}
      <Link className="underline" href="/services/landlord-tenant/">
        <T>residential tenancy disputes</T>
      </Link>
      <T>
        , including repairs, rent arrears and eviction notices. Tell us which
        side you’re on and whether a hearing is scheduled.
      </T>
    </>,
  ],
  ...(siteConfig.notary
    ? [
        [
          "Can I walk in to have a document notarized?",
          <>
            <T>
              Visits are by appointment only. Call with the document name and
              any instructions you received.
            </T>{" "}
            <Link href="/services/notary/" className="underline">
              <T>See how to prepare for a notary appointment</T>
            </Link>
            <T>.</T>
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
        <h2>
          <T>Consultations, fees and getting in touch</T>
        </h2>
        <QuestionList questions={questions} />
        {siteConfig.contactMode === "off" && (
          <p className="notice mt-6">
            <T>The preview form does not send or save inquiries.</T>{" "}
            <Link href="/contact/" className="underline">
              <T>Call, text or email us directly.</T>
            </Link>
          </p>
        )}
      </section>
      <section className="mt-10">
        <h2>
          <T>Questions about our services</T>
        </h2>
        <QuestionList questions={serviceQuestions} />
      </section>
      <ContactCTA />
    </PageFrame>
  );
}
