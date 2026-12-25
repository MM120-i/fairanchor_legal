import { T } from "@/components/language";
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
          <h2>
            <T>What to share in your first message</T>
          </h2>
          <p>
            <T>
              {
                "Give your name, a way to reach you, the general topic and any upcoming deadline. For example, “I received a traffic ticket and have a response deadline next week. Could we arrange a call?”"
              }
            </T>
          </p>
          <p>
            <strong>
              <T>
                {
                  "Keep confidential details and documents out of your first message."
                }
              </T>
            </strong>{" "}
            <T>
              {
                "Leave out identification numbers, financial or medical records, names of other people involved and detailed accounts of events."
              }
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Sharing documents safely</T>
          </h2>
          <p>
            <T>
              {
                "Emails, texts and app messages can reach the wrong person or be seen by someone with access to a shared device. Before sending documents or evidence, call"
              }
            </T>{" "}
            <a className="underline" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>{" "}
            <T>
              {"to ask what FairAnchor needs and how to share it securely."}
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>When FairAnchor acts for you</T>
          </h2>
          <p>
            <T>
              {
                "An inquiry or an automatic reply does not confirm that FairAnchor has agreed to represent you. Before relying on the practice to act, confirm that the practitioner has accepted your matter and agreed with you on the work to be done."
              }
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Deadlines and outcomes</T>
          </h2>
          <p>
            <T>
              {
                "Contacting FairAnchor does not extend a deadline or change a hearing date. If a deadline is near, seek prompt legal help. Do not wait for a reply before taking steps to meet it."
              }
            </T>
          </p>
          <p>
            <T>
              {
                "Laws and procedures can change. Each matter depends on its facts, and FairAnchor cannot guarantee a particular result."
              }
            </T>
          </p>
        </section>
        <p className="mt-8">
          <T>Read our</T>{" "}
          <Link className="underline" href="/privacy/">
            <T>privacy notice</T>
          </Link>{" "}
          <T>and</T>{" "}
          <Link className="underline" href="/terms/">
            <T>website terms</T>
          </Link>
          <T>.</T>
        </p>
      </div>
    </PageFrame>
  );
}
