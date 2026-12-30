import { ConsultationLink } from "@/components/consultation";
import { ContactWarning } from "./contact-warning";
import { Tagline } from "@/components/tagline";
import { PracticeHours } from "@/components/practice-hours";

import {
  LocalizedLink as Link,
  T,
  LanguageSwitch,
  LocalizedNav,
} from "@/components/language";

import Image from "next/image";
import { Container } from "@/components/ui";
import { OfficeMap } from "./office-map";
import { SocialLinks } from "./social-links";
import { SiteNavigation } from "@/components/site-navigation";
import { siteConfig } from "@/lib/site-config";
import { navigation } from "@/lib/navigation";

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
            <p id="office-title">
              <T>
                {siteConfig.receivesClients
                  ? "Our Scarborough office"
                  : "Consultation hours"}
              </T>
            </p>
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
            <OfficeMap address={siteConfig.address} />
          )}
        </section>
        <div className="footer-grid">
          <div>
            <SiteLogo />
            <Tagline text={siteConfig.tagline} />
            <p>
              <T>{siteConfig.serviceAreaStatement}</T>{" "}
              <T>{siteConfig.languages}</T>
              <T>.</T>
            </p>
            <LanguageSwitch className="text-link" />
          </div>
          <LocalizedNav aria-label="Footer navigation">
            <strong className="footer-label">
              <T>Useful links</T>
            </strong>
            <ul>
              {navigation.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} prefetch={false}>
                    <T>{label}</T>
                  </Link>
                </li>
              ))}
            </ul>
          </LocalizedNav>
          <div>
            <strong className="footer-label">
              <T>Contact the practice</T>
            </strong>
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
