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
        Website preview · Business details and content awaiting approval
      </Container>
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <Container className="header-inner">
        <Link href="/" className="wordmark" aria-label="FairAnchor home">
          {siteConfig.displayName}
          <small>Paralegal services</small>
        </Link>
        <div className="header-contact">
          <p>
            {siteConfig.serviceArea.join(" & ")}
            <span>Information. Guidance. A clear next step.</span>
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
            <Link href="/" className="wordmark">
              {siteConfig.displayName}
            </Link>
            <p>
              Learn about the practice, find service information and get in
              touch.
            </p>
            <p className="footer-area">{siteConfig.serviceArea.join(" / ")}</p>
          </div>
          <nav aria-label="Footer navigation">
            <h2>Useful links</h2>
            <ul>
              {footerLinks.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2>Contact the practice</h2>
            <EmailContact />
            <p>
              {siteConfig.phone ?? "[Business phone pending]"}
              <br />
              {siteConfig.hours ?? "[Office hours pending]"}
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
