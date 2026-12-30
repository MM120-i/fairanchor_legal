import { ConsultationDetails } from "@/components/consultation";
import { PracticeHours } from "@/components/practice-hours";
import { LocalizedLink as Link, T, BengaliLink } from "@/components/language";
import { ContactWarning } from "@/components/contact-warning";
import { WhatsAppQR } from "@/components/whatsapp-qr";
import { services } from "@/lib/services";
import { PageFrame } from "@/components/page-frame";
import { ContactForm } from "@/components/contact-form";
import { EmailContact } from "@/components/email-contact";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact us in Scarborough",
  `Call or text ${siteConfig.phone} to arrange a free initial consultation with FairAnchor in Scarborough. Speak with us in English or Bengali by phone or online.`,
  "/contact/",
);

export default function Page() {
  const showForm = siteConfig.contactMode !== "off";
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();

  if (
    siteConfig.contactMode === "live" &&
    !/^0x[\w-]{16,28}$/.test(siteKey ?? "")
  ) {
    throw new Error(
      "Set a production Turnstile site key for the live contact form.",
    );
  }

  const whatsapp = (
    <section
      className={
        showForm ? "mt-6 border-y border-line py-5" : "side-note text-center"
      }
    >
      <h2>WhatsApp</h2>
      <p>
        <T>Scan the code or tap it to open WhatsApp.</T>
      </p>
      <ContactWarning />
      <a
        className="mt-3 inline-flex max-w-full flex-col items-center gap-2"
        href={`https://wa.me/${siteConfig.phoneNumber.slice(1)}`}
      >
        <WhatsAppQR phone={siteConfig.phone} />
        <span className="text-link">
          <T>Open WhatsApp chat</T> <span aria-hidden="true">↗</span>
        </span>
      </a>
      <p className="text-sm">
        <T>
          Messages go to the practice phone. WhatsApp is not a secure channel
          for documents. We reply during appointment hours
        </T>{" "}
        (<PracticeHours />)<T>.</T>
      </p>
    </section>
  );

  return (
    <PageFrame
      eyebrow="Contact"
      banner="notebook"
      title="Contact FairAnchor in Scarborough"
      intro={<ConsultationDetails />}
    >
      {siteConfig.responseTime && (
        <p className="mb-6 font-semibold" id="response-time">
          <T bn={siteConfig.responseTimeBn}>
            <span lang="en">{siteConfig.responseTime}</span>
          </T>
        </p>
      )}
      <div className="split contact-layout">
        <aside className="side-note">
          <h2>
            <T>Call or text</T>
          </h2>
          <ContactWarning />
          <p>
            <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>{" "}
            ·{" "}
            <a className="text-link" href={`sms:${siteConfig.phoneNumber}`}>
              <T>Send a text</T>
            </a>
            <br />
            <T>Use the same number for imo, Telegram or Viber.</T>
          </p>
          {showForm && whatsapp}
          {siteConfig.email && (
            <>
              <h2 className="mt-6" id="email-heading">
                <T>Email FairAnchor</T>
              </h2>
              <ContactWarning />
              <EmailContact />
            </>
          )}
          <h2 className="mt-6" id="office">
            <T>Consultation hours</T>
          </h2>
          {siteConfig.receivesClients && (
            <p>
              <a className="text-link" href={siteConfig.mapUrl}>
                <T bn={siteConfig.addressBn}>{siteConfig.address}</T>
              </a>
            </p>
          )}
          <p>
            <PracticeHours />
            <T>.</T>
          </p>
          <p lang="bn">
            আমরা বাংলা ভাষায়ও কথা বলি।{" "}
            <BengaliLink className="underline">বাংলায় সেবার তথ্য</BengaliLink>
          </p>
          <Link href="/disclaimer/" className="text-link">
            <T>Read the legal disclaimer</T>
          </Link>
        </aside>
        {siteConfig.contactMode === "off" ? (
          whatsapp
        ) : (
          <ContactForm
            siteKey={
              siteConfig.contactMode === "live" || siteKey === "ci-widget"
                ? siteKey
                : undefined
            }
            mode={siteConfig.contactMode}
            localEmail={siteConfig.localEmail}
            serviceOptions={[
              ...services.map(({ slug, title }) => ({
                value: slug,
                label: title,
              })),
              { value: "general", label: "General inquiry / Not sure" },
            ]}
          />
        )}
      </div>
    </PageFrame>
  );
}
