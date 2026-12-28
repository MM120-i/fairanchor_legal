import { T } from "@/components/language";
import { PageFrame } from "@/components/page-frame";
import { ContactWarning } from "@/components/contact-warning";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Website accessibility and accommodations",
  "Request an accessible format, arrange an accommodation or report a problem using the FairAnchor website.",
  "/accessibility/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Accessibility"
      title="Accessibility and accommodations"
      intro="We want everyone to be able to find information and contact the practice in English or Bengali."
    >
      <div className="prose-sections">
        <section>
          <h2>
            <T>Using this website</T>
          </h2>
          <p>
            <T>
              We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.2
              Level AA. We test keyboard navigation, screen layouts and colour
              contrast.
            </T>
          </p>
          <p>
            <T>
              Without JavaScript, the language link opens the Bengali overview
              or English homepage instead of translating the current page. If
              you cannot scan the WhatsApp code, use the text link below it.
            </T>
          </p>
          {siteConfig.contactMode !== "off" && (
            <p>
              <T>
                The inquiry form requires JavaScript. If you cannot use it, call
                the practice instead.
              </T>
            </p>
          )}
        </section>
        <section>
          <h2>
            <T>Request an accommodation or an alternate format</T>
          </h2>
          <p>
            <T>
              Tell us which information or appointment you need help with and
              what would work for you, such as large print or a phone
              explanation. You do not need to share a diagnosis.
            </T>
          </p>
        </section>
        <section>
          <h2>
            <T>Accessibility feedback</T>
          </h2>
          <p>
            <T>
              To report a barrier, tell us which page you used, what happened
              and how you would like us to respond.
            </T>
          </p>
          <ContactWarning />
          <p>
            <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>
            {siteConfig.email && (
              <>
                <br />
                <a className="text-link" href={`mailto:${siteConfig.email}`}>
                  {siteConfig.email}
                </a>
              </>
            )}
          </p>
        </section>
      </div>
    </PageFrame>
  );
}
