import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui";
import { OfficeMap } from "./office-map";
import { LanguageSwitch, SiteNavigation } from "@/components/site-navigation";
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
    <Link
      href="/"
      prefetch={false}
      className="wordmark"
      aria-label="FairAnchor home"
    >
      {siteConfig.logo ? (
        <Image
          src={siteConfig.logo}
          alt={siteConfig.displayName}
          width={768}
          height={768}
          loading={eager ? "eager" : "lazy"}
        />
      ) : (
        "FairAnchor Paralegal Services"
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
            {siteConfig.isPublic
              ? "Scarborough, Ontario · By appointment only"
              : siteConfig.contactMode === "test"
                ? "Website preview · Fictional delivery tests only"
                : "Website preview · The inquiry form does not send messages"}
          </p>
          <a href={`tel:${siteConfig.phoneNumber}`}>{siteConfig.phone}</a>
          <LanguageSwitch className="language-switch" />
        </Container>
      </div>
      <Container className="header-inner">
        <SiteLogo eager />
        <SiteNavigation />
        <Link className="button consultation-link" href="/contact/">
          Free consultation <span aria-hidden="true">→</span>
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
            <p className="eyebrow">Visit FairAnchor</p>
            <h2 id="office-title">Our Scarborough office</h2>
            <address>{siteConfig.address}</address>
            <p>{siteConfig.hours}.</p>
            <a className="text-link" href={siteConfig.mapUrl}>
              Open in Google Maps <span aria-hidden="true">↗</span>
            </a>
          </div>
          <OfficeMap />
        </section>
        <div className="footer-grid">
          <div>
            <SiteLogo />
            <p>Serving Toronto and the GTA in {siteConfig.languages}.</p>
            <LanguageSwitch className="text-link" />
          </div>
          <nav aria-label="Footer navigation">
            <h2>Useful links</h2>
            <ul>
              {footerLinks.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} prefetch={false}>
                    {label}
                  </Link>
                </li>
              ))}
              {siteConfig.notary && (
                <li>
                  <Link href="/services/notary/" prefetch={false}>
                    Notary services &amp; affidavits
                  </Link>
                </li>
              )}
            </ul>
          </nav>
          <div>
            <h2>Contact the practice</h2>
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
              All contact information <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>
            General information only. Contacting us does not confirm
            representation or extend a deadline. No outcome is guaranteed.
          </p>
          <div>
            <Link href="/privacy/" prefetch={false}>
              Privacy
            </Link>
            <Link href="/terms/" prefetch={false}>
              Terms
            </Link>
            <Link href="/disclaimer/" prefetch={false}>
              Legal disclaimer
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
