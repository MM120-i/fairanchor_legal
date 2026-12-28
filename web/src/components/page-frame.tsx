import {
  LocalizedLink as Link,
  T,
  LocalizedSection,
  LocalizedNav,
} from "@/components/language";

import type { ReactNode } from "react";
import { Container } from "@/components/ui";
import { ConsultationLink } from "@/components/consultation";
import { siteConfig } from "@/lib/site-config";
import type { Service } from "@/lib/services";
import { PageData } from "./page-data";
import { StockPhoto, type PhotoName } from "./stock-photo";

type PageFrameProps = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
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
      {siteConfig.isPublic && siteConfig.websiteUrl && eyebrow !== "404" && (
        <PageData
          origin={siteConfig.websiteUrl}
          areaServed={siteConfig.serviceArea}
          label={label}
          service={service}
        />
      )}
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

export function ContactCTA() {
  return (
    <aside className="contact-panel">
      <div>
        <p className="eyebrow">
          <T>Get in touch</T>
        </p>
        <h2>
          <T>Ready to discuss your matter?</T>
        </h2>
      </div>
      <ConsultationLink />
    </aside>
  );
}
