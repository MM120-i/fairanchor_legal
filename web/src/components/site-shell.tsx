import { T, LanguageSwitch, LocalizedNav } from "@/components/language";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui";
import { OfficeMap } from "./office-map";
import { SocialLinks } from "./social-links";
import { SiteNavigation } from "@/components/site-navigation";
import { siteConfig } from "@/lib/site-config";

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
        <T>FairAnchor home</T>
      </span>
      {siteConfig.logo ? (
        <Image
          src={siteConfig.logo}
          alt=""
          width={768}
          height={768}
          loading={eager ? "eager" : "lazy"}
        />
      ) : (
        <T>FairAnchor Paralegal Services</T>
      )}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="utility-bar">
        <Container>
          <p>
            <T>
              {siteConfig.isPublic
                ? "Scarborough, Ontario · By appointment only"
                : siteConfig.contactMode === "test"
                  ? "Website preview · Fictional delivery tests only"
                  : "Website preview · The inquiry form does not send messages"}
            </T>
          </p>
          <a href={`tel:${siteConfig.phoneNumber}`}>{siteConfig.phone}</a>
          <LanguageSwitch className="language-switch" />
        </Container>
      </div>
      <Container className="header-inner">
        <SiteLogo eager />
        <SiteNavigation />
        <Link className="button consultation-link" href="/contact/">
          <T>Free consultation</T> <span aria-hidden="true">→</span>
        </Link>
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
              <T>Visit FairAnchor</T>
            </p>
            <h2 id="office-title">
              <T>Our Scarborough office</T>
            </h2>
            <address>
              <T>{siteConfig.address}</T>
            </address>
            <p>
              <T>{siteConfig.hours}</T>
              <T>.</T>
            </p>
            <a className="text-link" href={siteConfig.mapUrl}>
              <T>Open in Google Maps</T> <span aria-hidden="true">↗</span>
            </a>
          </div>
          <OfficeMap />
        </section>
        <div className="footer-grid">
          <div>
            <SiteLogo />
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
            <Link href="/contact/" className="text-link">
              <T>All contact information</T> <span aria-hidden="true">→</span>
            </Link>
            <SocialLinks />
          </div>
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
