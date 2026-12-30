import { LocalizedLink as Link, T } from "@/components/language";
import { pageMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import { PageFrame, ContactCTA } from "@/components/page-frame";

export const metadata = pageMetadata(
  "Website terms",
  "Read the terms for using the FairAnchor website, finding general information about paralegal services and contacting the practice in Scarborough.",
  "/terms/",
);

export default function Page() {
  const { effective_date: effective, version } = siteConfig.terms;
  return (
    <PageFrame
      eyebrow="Website terms"
      title="Website terms"
      intro="General information about using this website and contacting the practice."
    >
      <div className="prose-sections">
        {(effective || version.trim()) && (
          <dl className="mb-8 flex flex-wrap gap-8" id="terms-details">
            {effective && (
              <div>
                <dt className="font-semibold">
                  <T>Effective date</T>
                </dt>
                <dd>
                  <time dateTime={effective}>{effective}</time>
                </dd>
              </div>
            )}
            {version.trim() && (
              <div>
                <dt className="font-semibold">
                  <T>Version</T>
                </dt>
                <dd>{version}</dd>
              </div>
            )}
          </dl>
        )}
        <section>
          <h2>
            <T>General information</T>
          </h2>
          <p>
            <T>
              This website provides general information, not advice tailored to
              your circumstances. Information and procedures may change. The
              practitioner must assess the facts before giving advice for a
              particular matter.
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Contact and representation</T>
          </h2>
          <p>
            <T>
              Reading this website, sending a message or receiving an automated
              acknowledgment does not automatically create a paralegal–client
              relationship. The practice must review and accept the matter under
              agreed terms.
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Deadlines and outcomes</T>
          </h2>
          <p>
            <T>
              Contacting FairAnchor does not pause a response deadline or court
              appearance. No outcome, insurance effect or response time is
              guaranteed.
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Using the website</T>
          </h2>
          <p>
            <T>
              Use the site lawfully. Do not interfere with its security or send
              harmful material. Keep confidential information and documents out
              of initial inquiries. See the
            </T>{" "}
            <Link className="underline" href="/disclaimer/">
              <T>legal disclaimer</T>
            </Link>{" "}
            <T>for guidance on sharing information safely.</T>
          </p>
        </section>
        <section>
          <h2>
            <T>Content and external links</T>
          </h2>
          <p>
            <T>
              Original content and third-party materials remain subject to their
              respective ownership and usage terms. External websites have their
              own terms and privacy practices, and their information may change.
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Questions and updates</T>
          </h2>
          <p>
            <T>For questions, use our</T>{" "}
            <Link className="underline" href="/contact/">
              <T>Contact page</T>
            </Link>
            <T>
              . These terms apply from the date this version is published. They
              do not exclude obligations or rights that cannot lawfully be
              excluded.
            </T>
          </p>
        </section>
      </div>
      <ContactCTA />
    </PageFrame>
  );
}
