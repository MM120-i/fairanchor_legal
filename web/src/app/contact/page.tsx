import Link from "next/link";
import { services } from "@/lib/services";
import { PageFrame } from "@/components/page-frame";
import { ContactForm } from "@/components/contact-form";
import { EmailContact } from "@/components/email-contact";
import { siteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Contact our Scarborough office",
  "Call, text or email FairAnchor in Scarborough. Appointments are available daily in English and Bengali.",
  "/contact/",
);

export default function Page() {
  return (
    <PageFrame
      eyebrow="Contact"
      title="Contact FairAnchor in Scarborough"
      intro="Arrange a free 15-minute initial consultation in person, by phone or virtually. All services are available in English and Bengali."
    >
      <div className="split contact-layout">
        <aside className="side-note">
          <h2>Call or text</h2>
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
          <h2 className="mt-6">Visit by appointment</h2>
          <p>
            <a
              className="text-link"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.address)}`}
            >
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
            Keep your message brief. Leave out identification numbers,
            confidential documents and detailed evidence. Contacting us does not
            confirm representation or extend a deadline.
          </p>
        </aside>
        <ContactForm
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
