import Link from "next/link";
import { DraftNotice, PageFrame } from "@/components/page-frame";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

export const metadata = pageMetadata(
  "Legal disclaimer",
  "Learn what to share when contacting FairAnchor, how representation is confirmed and what to do if you have an upcoming deadline.",
  "/disclaimer/",
);

export default function DisclaimerPage() {
  return (
    <PageFrame
      eyebrow="Legal disclaimer"
      title="Legal disclaimer"
      intro="This website provides general information. For legal advice about your situation, speak with a licensed legal professional who can review the facts."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>What to share in your first message</h2>
          <p>
            Give your name, a way to reach you, the general topic and any
            upcoming deadline. For example, “I received a traffic ticket and
            have a response deadline next week. Could we arrange a call?”
          </p>
          <p>
            <strong>
              Keep confidential details and documents out of your first message.
            </strong>{" "}
            Leave out identification numbers, financial or medical records,
            names of other people involved and detailed accounts of events.
          </p>
        </section>
        <section>
          <h2>Sharing documents safely</h2>
          <p>
            Emails, texts and app messages can reach the wrong person or be seen
            by someone with access to a shared device. Before sending documents
            or evidence, call{" "}
            <a className="underline" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>{" "}
            to ask what FairAnchor needs and how to share it securely.
          </p>
        </section>
        <section>
          <h2>When FairAnchor acts for you</h2>
          <p>
            An inquiry or an automatic reply does not confirm that FairAnchor
            has agreed to represent you. Before relying on the practice to act,
            confirm that the practitioner has accepted your matter and agreed
            with you on the work to be done.
          </p>
        </section>
        <section>
          <h2>Deadlines and outcomes</h2>
          <p>
            Contacting FairAnchor does not extend a deadline or change a hearing
            date. If a deadline is near, seek prompt legal help. Do not wait for
            a reply before taking steps to meet it.
          </p>
          <p>
            Laws and procedures can change. Each matter depends on its facts,
            and FairAnchor cannot guarantee a particular result.
          </p>
        </section>
        <p className="mt-8">
          Read our{" "}
          <Link className="underline" href="/privacy/">
            privacy notice
          </Link>{" "}
          and{" "}
          <Link className="underline" href="/terms/">
            website terms
          </Link>
          .
        </p>
      </div>
    </PageFrame>
  );
}
