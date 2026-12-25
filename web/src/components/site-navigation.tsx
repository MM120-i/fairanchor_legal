"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function LanguageSwitch({ className }: { className?: string }) {
  const path = usePathname().replace(/\/?$/, "/");
  const bengali = path === "/bengali/";
  // The shared layout stays mounted during navigation. Direct visits to
  // the Bengali overview can always return to the English home page.
  const [englishPage, setEnglishPage] = useState("/");
  if (!bengali && path !== englishPage && /^\/(?:[a-z0-9-]+\/)*$/.test(path)) {
    setEnglishPage(path);
  }

  const language = bengali ? "en" : "bn";
  return (
    <Link
      href={bengali ? englishPage : "/bengali/"}
      prefetch={false}
      className={className}
      lang={language}
      hrefLang={language}
    >
      <span aria-hidden="true">⇄</span> {bengali ? "English" : "বাংলা"}
    </Link>
  );
}

const navigation = [
  { href: "/", label: "Home" },
  { href: "/services/", label: "Services" },
  { href: "/about/", label: "About us" },
  { href: "/how-it-works/", label: "How it works" },
  { href: "/faqs/", label: "FAQs" },
  { href: "/contact/", label: "Contact us" },
] as const;

export function SiteNavigation() {
  const pathname = usePathname();
  const currentPath =
    pathname === "/" ? "/" : `${pathname.replace(/\/$/, "")}/`;

  return (
    <nav className="main-navigation" aria-label="Main navigation">
      <ul>
        {navigation.map(({ href, label }) => {
          const isCurrentPage = currentPath === href;
          const isCurrentSection = href !== "/" && currentPath.startsWith(href);

          return (
            <li key={href}>
              <Link
                prefetch={false}
                href={href}
                className={
                  isCurrentPage || isCurrentSection ? "is-active" : undefined
                }
                aria-current={
                  isCurrentPage ? "page" : isCurrentSection ? true : undefined
                }
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
