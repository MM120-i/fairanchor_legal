"use client";

import { useLanguage } from "@/components/language";
import Link from "next/link";
import { usePathname } from "next/navigation";
const navigation = [
  { href: "/", label: "Home" },
  { href: "/services/", label: "Services" },
  { href: "/about/", label: "About us" },
  { href: "/how-it-works/", label: "How it works" },
  { href: "/faqs/", label: "FAQs" },
  { href: "/contact/", label: "Contact us" },
] as const;

export function SiteNavigation() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const currentPath =
    pathname === "/" ? "/" : `${pathname.replace(/\/$/, "")}/`;

  return (
    <nav className="main-navigation" aria-label={t("Main navigation")}>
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
                {t(label)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
