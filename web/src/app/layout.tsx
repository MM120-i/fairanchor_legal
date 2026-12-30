import { T, LanguageProvider, SiteDocument } from "@/components/language";
import { LocalizedPageState } from "@/components/page-state";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";
import { PageMeasurement } from "@/components/page-measurement";
import { BusinessData } from "@/components/business-data";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.displayName,
  verification: siteConfig.measurement.verification
    ? { google: siteConfig.measurement.verification }
    : undefined,
  icons: {
    icon: [
      { url: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  description: `Learn about ${siteConfig.displayName} and how to contact the practice.`,
  ...(siteConfig.isPublic && siteConfig.websiteUrl
    ? { metadataBase: new URL(siteConfig.websiteUrl) }
    : {}),
  robots: {
    index: siteConfig.isPublic,
    follow: siteConfig.isPublic,
  },
};

type RootLayoutProps = {
  children: ReactNode;
};

const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <SiteDocument>
      <body className="flex min-h-screen flex-col antialiased">
        <LanguageProvider>
          <BusinessData />
          {siteConfig.measurement.ga4 && (
            <PageMeasurement id={siteConfig.measurement.ga4} />
          )}
          <a href="#main-content" className="skip-link" tabIndex={0}>
            <T>Skip to content</T>
          </a>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1">
            <LocalizedPageState>{children}</LocalizedPageState>
          </main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </SiteDocument>
  );
};

export default RootLayout;
