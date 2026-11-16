import type { Metadata } from "next";
import type { ReactNode } from "react";

import {
  DevelopmentBanner,
  SiteFooter,
  SiteHeader,
} from "@/components/site-shell";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FairAnchor | Development Preview",
    template: "%s | FairAnchor",
  },
  description: "Private development preview of the FairAnchor website.",
  robots: {
    index: false,
    follow: false,
  },
};

type RootLayoutProps = {
  children: ReactNode;
};

const RootLayout = ({ children }: RootLayoutProps) => {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <DevelopmentBanner />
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
