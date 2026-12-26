import { T, LanguageProvider } from "@/components/language";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";
import { BusinessData } from "@/components/business-data";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.displayName,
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
        <LanguageProvider>
          <BusinessData />
          <a href="#main-content" className="skip-link" tabIndex={0}>
            <T>Skip to content</T>
          </a>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
};

export default RootLayout;
