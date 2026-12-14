import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink, Container } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import type { Service } from "@/lib/services";
import { PageData } from "./business-data";
import { StockPhoto, type PhotoName } from "./stock-photo";

type PageFrameProps = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
  service?: Service;
  lang?: "en" | "bn";
  showPhone?: boolean;
  banner?: PhotoName;
  highlights?: ReactNode;
};

export function PageFrame({
  eyebrow,
  title,
  intro,
  children,
  service,
  lang = "en",
  showPhone = false,
  banner,
  highlights,
}: PageFrameProps) {
  const label = service ? title : eyebrow;

  return (
    <>
      {eyebrow !== "404" && <PageData label={label} service={service} />}
      <section
        className={banner ? "page-hero photo-hero" : "page-hero"}
        lang={lang}
      >
        {banner && <StockPhoto photo={banner} banner eager />}
        <Container>
          <nav
            className="breadcrumbs"
            aria-label={lang === "bn" ? "বর্তমান পৃষ্ঠা" : "Breadcrumb"}
          >
            <ol>
              <li>
                <Link href="/">{lang === "bn" ? "হোম" : "Home"}</Link>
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
          {showPhone && (
            <a
              className="button button-primary mt-5"
              href={`tel:${siteConfig.phoneNumber}`}
            >
              {lang === "bn" ? "ফোন করুন" : "Call"}{" "}
              <span className="whitespace-nowrap">{siteConfig.phone}</span>
            </a>
          )}
        </Container>
      </section>
      {highlights}
      <section className="section" lang={lang}>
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
