"use client";

import { LocalizedLink as Link, useLanguage } from "@/components/language";
import { usePathname } from "next/navigation";
import { navigation } from "@/lib/navigation";
import { englishPath } from "@/lib/locales";

export function SiteNavigation() {
  const { t } = useLanguage();
  const pathname = englishPath(usePathname());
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
                tabIndex={0}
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
