import { T, LocalizedSection, LocalizedNav } from "@/components/language";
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

  showPhone = false,
  banner,
  highlights,
}: PageFrameProps) {
  const label = service ? title : eyebrow;

  return (
    <>
      {eyebrow !== "404" && <PageData label={label} service={service} />}
      <LocalizedSection
        className={banner ? "page-hero photo-hero" : "page-hero"}
      >
        {banner && <StockPhoto photo={banner} banner eager />}
        <Container>
          <LocalizedNav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">
                  <T>Home</T>
                </Link>
              </li>
              {service && (
                <li>
                  <Link href="/services/">
                    <T>Services</T>
                  </Link>
                </li>
              )}
              <li aria-current="page">
                <T>{label}</T>
              </li>
            </ol>
          </LocalizedNav>
          <h1>
            <T>{title}</T>
          </h1>
          <p className="lead">
            <T>{intro}</T>
          </p>
          {showPhone && (
            <a
              className="button button-primary mt-5"
              href={`tel:${siteConfig.phoneNumber}`}
            >
              <T>Call</T>{" "}
              <span className="whitespace-nowrap">{siteConfig.phone}</span>
            </a>
          )}
        </Container>
      </LocalizedSection>
      {highlights}
      <LocalizedSection className="section">
        <Container>{children}</Container>
      </LocalizedSection>
    </>
  );
}

export function DraftNotice() {
  if (siteConfig.isPublic) {
    return null;
  }

  return (
    <p className="notice">
      <strong>
        <T>Preview.</T>
      </strong>{" "}
      <T>Final website review is in progress.</T>
    </p>
  );
}

export function ContactCTA() {
  return (
    <aside className="contact-panel">
      <div>
        <p className="eyebrow">
          <T>Get in touch</T>
        </p>
        <h2>
          <T>{siteConfig.consultation}</T>
        </h2>
        <p>
          <T>
            {
              "Arrange a time in person, by phone or online. There’s no obligation to proceed."
            }
          </T>
        </p>
      </div>
      <ButtonLink href="/contact/">
        <T>Contact FairAnchor</T> <span aria-hidden="true">→</span>
      </ButtonLink>
    </aside>
  );
}
