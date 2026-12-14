import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink, Container } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import type { Service } from "@/lib/services";
import { PageData } from "./business-data";

type PageFrameProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
  service?: Service;
};

export function PageFrame({
  eyebrow,
  title,
  intro,
  children,
  service,
}: PageFrameProps) {
  const label = service ? title : eyebrow;

  return (
    <>
      {eyebrow !== "404" && <PageData label={label} service={service} />}
      <section className="page-hero">
        <Container>
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              {service && (
                <li>
                  <Link href="/services/">Services</Link>
                </li>
              )}
              <li aria-current="page">{label}</li>
            </ol>
          </nav>
          <h1>{title}</h1>
          <p className="lead">{intro}</p>
        </Container>
      </section>
      <section className="section">
        <Container>{children}</Container>
      </section>
    </>
  );
}

export function DraftNotice() {
  if (siteConfig.isPublic) {
    return null;
  }

  return (
    <p className="notice">
      <strong>Preview.</strong> Final website review is in progress.
    </p>
  );
}

export function ContactCTA() {
  return (
    <aside className="contact-panel">
      <div>
        <p className="eyebrow">Get in touch</p>
        <h2>{siteConfig.consultation}</h2>
        <p>
          Arrange a time in person, by phone or online. There’s no obligation to
          proceed.
        </p>
      </div>
      <ButtonLink href="/contact/">
        Contact FairAnchor <span aria-hidden="true">→</span>
      </ButtonLink>
    </aside>
  );
}
