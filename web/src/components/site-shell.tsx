import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui";
import { EmailContact } from "@/components/email-contact";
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

export function DevelopmentBanner() {
  return (
    <div className="preview-banner">
      <Container>
        Website preview · The inquiry form does not send messages
      </Container>
    </div>
  );
}

function SiteLogo({ eager = false }: { eager?: boolean }) {
  return (
    <Link href="/" className="wordmark" aria-label="FairAnchor home">
      {siteConfig.notary ? (
        <Image
          src="/images/fairanchor-logo.webp"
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
      <Container className="header-inner">
        <SiteLogo eager />
        <div className="header-contact">
          <Link href="/bengali/" className="text-link language-link" lang="bn">
            বাংলায় সেবা
          </Link>
          <p>
            <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
              {siteConfig.phone}
            </a>
            <span>{siteConfig.consultation}</span>
          </p>
          <Link className="button button-primary" href="/contact/">
            Contact us <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
      <div className="navigation-bar">
        <Container>
          <SiteNavigation />
        </Container>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-grid">
          <div>
            <SiteLogo />
            <p>Serving Toronto and the GTA from Scarborough.</p>
            <p className="footer-area">
              {siteConfig.languages}
              <br />
              <Link href="/bengali/" className="underline" lang="bn">
                বাংলায় সেবা ও যোগাযোগ
              </Link>
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <h2>Useful links</h2>
            <ul>
              {footerLinks.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
              {siteConfig.notary && (
                <li>
                  <Link href="/services/notary/">
                    Notary services &amp; affidavits
                  </Link>
                </li>
              )}
            </ul>
          </nav>
          <div>
            <h2>Contact the practice</h2>
            <EmailContact />
            <p>
              <a className="text-link" href={`tel:${siteConfig.phoneNumber}`}>
                {siteConfig.phone}
              </a>
              <br />
              {siteConfig.address}
              <br />
              {siteConfig.hours}
            </p>
            <Link href="/contact/" className="text-link">
              All contact information <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>
            General information only. Sending an email does not establish a
            client relationship. No outcome is guaranteed.
          </p>
          <div>
            <Link href="/privacy/">Privacy</Link>
            <Link href="/terms/">Terms</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
