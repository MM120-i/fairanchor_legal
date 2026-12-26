import { T, BengaliLink } from "@/components/language";
import Link from "next/link";
import Image from "next/image";
import { services } from "@/lib/services";
import { PageFrame } from "@/components/page-frame";
import { ContactForm } from "@/components/contact-form";
import { EmailContact } from "@/components/email-contact";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact our Scarborough office",
  `Call ${siteConfig.phone} or email FairAnchor to arrange a consultation. Visit ${siteConfig.address} by appointment only.`,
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
      <a
        className="mt-3 inline-flex max-w-full flex-col items-center gap-2"
        href={`https://wa.me/${siteConfig.phoneNumber.slice(1)}`}
      >
        <Image
          src="/images/whatsapp-qr.svg"
          width={296}
          height={296}
          alt=""
          className="h-auto w-full max-w-74"
        />
        <span className="text-link">
          <T>Open WhatsApp chat</T> <span aria-hidden="true">↗</span>
        </span>
      </a>
      <p className="text-sm">
        <T>Please leave out documents and confidential details.</T>
      </p>
    </section>
  );

  return (
    <PageFrame
      eyebrow="Contact"
      banner="notebook"
      title="Contact FairAnchor in Scarborough"
      intro={`We serve Toronto and the GTA in ${siteConfig.languages}. Arrange a free ${siteConfig.consultationMinutes}-minute initial consultation in person, by phone or online.`}
    >
      <div className="split contact-layout">
        <aside className="side-note">
          <h2>
            <T>Before you send a message</T>
          </h2>
          <p>
            <T>
              {
                "Share only your contact details, the general topic and any upcoming deadline. Keep confidential details and attachments out of email, texts and messaging apps. Call first to ask how to share documents securely."
              }
            </T>
          </p>
          <Link href="/disclaimer/" className="text-link">
            <T>Read the legal disclaimer</T>
          </Link>
          <h2 className="mt-6">
            <T>Call or text</T>
          </h2>
          <p>
            <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>{" "}
            ·{" "}
            <a className="text-link" href={`sms:${siteConfig.phoneNumber}`}>
              <T>Send a text</T>
            </a>
          </p>
          <p>
            <T>Use the same number for imo, Telegram or Viber.</T>
          </p>
          {showForm && whatsapp}
          <h2 className="mt-6" id="email-heading">
            <T>Email FairAnchor</T>
          </h2>
          <EmailContact />
          {siteConfig.alternateEmail && (
            <p>
              <T>Alternate email</T>
              <br />
              <a
                className="text-link"
                href={`mailto:${siteConfig.alternateEmail}`}
              >
                {siteConfig.alternateEmail}
              </a>
            </p>
          )}
          <h2 className="mt-6" id="office">
            <T>Visit by appointment</T>
          </h2>
          <p>
            <a className="text-link" href={siteConfig.mapUrl}>
              <T>{siteConfig.address}</T>
            </a>
          </p>
          <p>
            <T>{siteConfig.hours}</T>
            <T>.</T>
          </p>
          <p lang="bn">
            আমরা বাংলা ভাষায়ও কথা বলি।{" "}
            <BengaliLink className="underline">বাংলায় সেবার তথ্য</BengaliLink>
          </p>
          <p>
            <T>
              {
                "Contacting us does not confirm representation or extend a deadline."
              }
            </T>
          </p>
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
