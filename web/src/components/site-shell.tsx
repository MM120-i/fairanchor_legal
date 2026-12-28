import { ConsultationLink } from "@/components/consultation";
import { ContactWarning } from "./contact-warning";
import { Tagline } from "@/components/tagline";
import { PracticeHours } from "@/components/practice-hours";
import { T, LanguageSwitch, LocalizedNav } from "@/components/language";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui";
import { OfficeMap } from "./office-map";
import { SocialLinks } from "./social-links";
import { SiteNavigation } from "@/components/site-navigation";
import { siteConfig } from "@/lib/site-config";

// Google Maps → Share → Embed a map. Refresh this if the office moves.
const embedUrl =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2884.8839873483607!2d-79.2832518!3d43.69217520000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89d4ce9bdfdc1a2d%3A0x73f6255e920b453b!2s3205%20Danforth%20Ave%2C%20Scarborough%2C%20ON%20M1L%201B8!5e0!3m2!1sen!2sca!4v1797286476176!5m2!1sen!2sca";

const footerLinks = [
  ["/", "Home"],
  ["/services/", "Services"],
  ["/about/", "About us"],
  ["/how-it-works/", "How it works"],
  ["/fees/", "Fees & consultations"],
  ["/faqs/", "Frequently asked questions"],
];

function SiteLogo({ eager = false }: { eager?: boolean }) {
  return (
    <Link href="/" prefetch={false} className="wordmark">
      <span className="sr-only">
        {siteConfig.displayName} · <T>Home</T>
      </span>
      {siteConfig.logo ? (
        <Image
          src="/images/fairanchor-logo-416.webp"
          alt=""
          width={416}
          height={416}
          loading={eager ? "eager" : "lazy"}
        />
      ) : (
        <span aria-hidden="true">{siteConfig.displayName}</span>
      )}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      {!siteConfig.isPublic && (
        <p id="draft-banner" className="draft-banner">
          <T>Draft — under review, not yet open for inquiries</T>
        </p>
      )}
      <div className="utility-bar">
        <Container>
          <p>
            <T>Scarborough, Ontario</T> · <PracticeHours />
          </p>
          <a href={`tel:${siteConfig.phoneNumber}`}>{siteConfig.phone}</a>
          <LanguageSwitch className="language-switch" />
        </Container>
      </div>
      <Container className="header-inner">
        <SiteLogo eager />
        <SiteNavigation />
        <ConsultationLink className="consultation-link" />
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Container>
        <section
          className="office-row"
          aria-labelledby="office-title"
          id="location"
        >
          <div>
            <p className="eyebrow">
              <T>Based in Scarborough</T>
            </p>
            <h2 id="office-title">
              <T>
                {siteConfig.receivesClients
                  ? "Our Scarborough office"
                  : "Consultation hours"}
              </T>
            </h2>
            {siteConfig.receivesClients && (
              <address>
                <T bn={siteConfig.addressBn}>{siteConfig.address}</T>
              </address>
            )}
            <p>
              <PracticeHours />
              <T>.</T>
            </p>
            {siteConfig.receivesClients && (
              <a className="text-link" href={siteConfig.mapUrl}>
                <T>Open in Google Maps</T> <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          {siteConfig.receivesClients && (
            <OfficeMap embedUrl={embedUrl} address={siteConfig.address} />
          )}
        </section>
        <div className="footer-grid">
          <div>
            <SiteLogo />
            <Tagline text={siteConfig.tagline} />
            <p>
              <T>Serving Toronto and the GTA in</T>{" "}
              <T>{siteConfig.languages}</T>
              <T>.</T>
            </p>
            <LanguageSwitch className="text-link" />
          </div>
          <LocalizedNav aria-label="Footer navigation">
            <h2>
              <T>Useful links</T>
            </h2>
            <ul>
              {footerLinks.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} prefetch={false}>
                    <T>{label}</T>
                  </Link>
                </li>
              ))}
              {siteConfig.notary && (
                <li>
                  <Link href="/services/notary/" prefetch={false}>
                    <T>Notary services &amp; affidavits</T>
                  </Link>
                </li>
              )}
            </ul>
          </LocalizedNav>
          <div>
            <h2>
              <T>Contact the practice</T>
            </h2>
            <ContactWarning />
            <p>
              <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
                {siteConfig.phone}
              </a>
              <br />
              {siteConfig.email && (
                <a className="underline" href={`mailto:${siteConfig.email}`}>
                  {siteConfig.email}
                </a>
              )}
            </p>
            <ConsultationLink className="mt-3" />
            <SocialLinks />
          </div>
        </div>
        <div className="firm-identity">
          <p>
            © {new Date().getUTCFullYear()} {siteConfig.displayName}
          </p>
          {siteConfig.solePractitioner && (
            <p>
              <T>{siteConfig.solePractitioner}</T>
            </p>
          )}
        </div>
        <div className="footer-bottom">
          <p>
            <T>
              {
                "General information only. Contacting us does not confirm representation or extend a deadline. No outcome is guaranteed."
              }
            </T>
          </p>
          <div>
            <Link href="/accessibility/" prefetch={false}>
              <T>Accessibility</T>
            </Link>
            <Link href="/privacy/" prefetch={false}>
              <T>Privacy</T>
            </Link>
            <Link href="/terms/" prefetch={false}>
              <T>Terms</T>
            </Link>
            <Link href="/disclaimer/" prefetch={false}>
              <T>Legal disclaimer</T>
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
