import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageFrame, DraftNotice, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Website terms",
  "General information about using this website and contacting the practice.",
  "/terms/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Website terms"
      title="Website terms"
      intro="General information about using this website and contacting the practice."
    >
      <DraftNotice />
      <div className="prose-sections">
        <section>
          <h2>General information</h2>
          <p>
            This website provides general information, not advice tailored to
            your circumstances. Information and procedures may change. The
            practitioner must assess the facts before giving advice for a
            particular matter.
          </p>
        </section>
        <section>
          <h2>Contact and representation</h2>
          <p>
            Reading this website, sending a message or receiving an automated
            acknowledgment does not automatically create a paralegal–client
            relationship. The practice must review and accept the matter under
            agreed terms.
          </p>
        </section>
        <section>
          <h2>Deadlines and outcomes</h2>
          <p>
            Contacting FairAnchor does not pause a response deadline or court
            appearance. No outcome, insurance effect or response time is
            guaranteed.
          </p>
        </section>
        <section>
          <h2>Using the website</h2>
          <p>
            Use the site lawfully. Do not interfere with its security or send
            harmful material. Keep confidential information and documents out of
            initial inquiries. See the{" "}
            <Link className="underline" href="/disclaimer/">
              legal disclaimer
            </Link>{" "}
            for guidance on sharing information safely.
          </p>
        </section>
        <section>
          <h2>Content and external links</h2>
          <p>
            Original content and third-party materials remain subject to their
            respective ownership and usage terms. External websites have their
            own terms and privacy practices, and their information may change.
          </p>
        </section>
        <section>
          <h2>Questions and updates</h2>
          <p>
            For questions, contact FairAnchor Paralegal &amp; Notary Services
            through our{" "}
            <Link className="underline" href="/contact/">
              Contact page
            </Link>
            . [Effective date pending.] These terms do not exclude obligations
            or rights that cannot lawfully be excluded.
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
