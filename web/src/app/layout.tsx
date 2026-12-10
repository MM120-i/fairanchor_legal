import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";
import { BusinessData } from "@/components/business-data";

import {
  DevelopmentBanner,
  SiteFooter,
  SiteHeader,
} from "@/components/site-shell";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: siteConfig.displayName,
    template: `%s | ${siteConfig.displayName}`,
  },
  description:
    "Learn about FairAnchor’s services and how to contact the practice.",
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
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <BusinessData />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        {!siteConfig.isPublic && <DevelopmentBanner />}
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
};

export default RootLayout;
