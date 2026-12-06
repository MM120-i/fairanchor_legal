import Link from "next/link";
import { Container } from "@/components/ui";
const navigation = [
  ["/services", "Services"],
  ["/about", "About"],
  ["/how-it-works", "How it works"],
  ["/fees", "Fees"],
  ["/faqs", "FAQs"],
];
export function DevelopmentBanner() {
  return (
    <div className="preview-banner">
      <Container>
        PREVIEW · Draft content and placeholders · Test inquiries only
      </Container>
    </div>
  );
}
export function SiteHeader() {
  return (
    <header className="site-header">
      <Container className="header-inner">
        <Link href="/" className="wordmark" aria-label="FairAnchor home">
          Fair<span>Anchor</span>
          <small>Clarity. Care. Direction.</small>
        </Link>
        <nav aria-label="Main navigation">
          <ul>
            {navigation.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="button button-primary" href="/contact">
          Get in touch <span aria-hidden="true">↗</span>
        </Link>
      </Container>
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
              Fair<span>Anchor</span>
            </Link>
            <p>
              Clear advice. Careful preparation.
              <br />
              Professional advocacy.
            </p>
            <p className="text-sm">
              Scarborough / Toronto · Proposed service area
            </p>
          </div>
          <div>
            <h2 className="text-xl">Explore</h2>
            <ul>
              {navigation.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl">Contact</h2>
            <p>
              [Business phone pending]
              <br />
              [Business email pending]
              <br />
              [Office and hours pending]
            </p>
            <Link href="/contact" className="text-link">
              Contact information →
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <p>
            General information only. No outcome is guaranteed. Submitting a
            form does not establish a client relationship.
          </p>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
