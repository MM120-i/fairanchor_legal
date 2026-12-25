import Link from "next/link";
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
  return (
    <PageFrame
      eyebrow="Contact"
      banner="handshake"
      title="Contact FairAnchor in Scarborough"
      intro={`We serve Toronto and the GTA in ${siteConfig.languages}. Arrange a free ${siteConfig.consultationMinutes}-minute initial consultation in person, by phone or online.`}
    >
      <div className="split contact-layout">
        <aside className="side-note">
          <h2>Before you send a message</h2>
          <p>
            Share only your contact details, the general topic and any upcoming
            deadline. Keep confidential details and attachments out of email,
            texts and messaging apps. Call first to ask how to share documents
            securely.
          </p>
          <Link href="/disclaimer/" className="text-link">
            Read the legal disclaimer
          </Link>
          <h2 className="mt-6">Call or text</h2>
          <p>
            <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>{" "}
            ·{" "}
            <a className="text-link" href={`sms:${siteConfig.phoneNumber}`}>
              Send a text
            </a>
          </p>
          <p>
            Use the same number for{" "}
            <a
              className="text-link"
              href={`https://wa.me/${siteConfig.phoneNumber.slice(1)}`}
            >
              WhatsApp
            </a>
            , imo, Telegram or Viber.
          </p>
          <h2 className="mt-6" id="email-heading">
            Email FairAnchor
          </h2>
          <EmailContact />
          {siteConfig.alternateEmail && (
            <p>
              Alternate email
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
            Visit by appointment
          </h2>
          <p>
            <a className="text-link" href={siteConfig.mapUrl}>
              {siteConfig.address}
            </a>
          </p>
          <p>{siteConfig.hours}.</p>
          <p lang="bn">
            আমরা বাংলা ভাষায়ও কথা বলি।{" "}
            <Link href="/bengali/" className="underline">
              বাংলায় সেবার তথ্য
            </Link>
          </p>
          <p>
            Contacting us does not confirm representation or extend a deadline.
          </p>
        </aside>
        <ContactForm
          mode={siteConfig.contactMode}
          serviceOptions={[
            ...services.map(({ slug, title }) => ({
              value: slug,
              label: title,
            })),
            { value: "general", label: "General inquiry / Not sure" },
          ]}
        />
      </div>
    </PageFrame>
  );
}
