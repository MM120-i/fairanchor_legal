"use client";

import Link from "next/link";
import { englishPath, bengaliPath, isBengali } from "@/lib/locales";
import { useRouter, usePathname } from "next/navigation";

import {
  createContext,
  use,
  useContext,
  useSyncExternalStore,
  type ReactNode,
  type ComponentProps,
} from "react";

type Language = "en" | "bn";
type Dictionary = Record<string, string>;
let bengali: Promise<Dictionary> | undefined;

// Share the same promise across renders, including a suspended first render.
function loadBengali() {
  return (bengali ??= import("@/lib/bn.json").then((data) => data.default));
}

// Translate only site copy. Keep surrounding spaces next to inline links.
function translate(dictionary: Dictionary, text: string) {
  const key = text.trim().replace(/\s+/g, " ");

  // An empty translation awaits owner review. Keep the original copy visible.
  return Object.hasOwn(dictionary, key) && dictionary[key]
    ? text.replace(text.trim(), () => dictionary[key])
    : text;
}

const identity = (text: string) => text;

const LanguageContext = createContext<{
  language: Language;
  ready: boolean;
  t: typeof identity;
} | null>(null);

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function SiteDocument({ children }: { children: ReactNode }) {
  const path = usePathname();
  return <html lang={isBengali(path) ? "bn" : "en"}>{children}</html>;
}

export function LocalizedLink({ href, ...props }: ComponentProps<typeof Link>) {
  const { language } = useLanguage();
  const target =
    language === "bn" && typeof href === "string" && /^\/(?!\/)/.test(href)
      ? bengaliPath(href)
      : href;

  return <Link {...props} href={target} />;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const ready = useSyncExternalStore(subscribe, client, server);
  const language = isBengali(path) ? "bn" : "en";
  const dictionary = language === "bn" ? use(loadBengali()) : null;

  const t = dictionary
    ? (text: string) => translate(dictionary, text)
    : identity;

  return (
    <LanguageContext.Provider value={{ language, ready, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("LanguageProvider is missing");
  }

  return context;
}

export function T({ children, bn }: { children: ReactNode; bn?: string }) {
  const { t, language } = useLanguage();

  if (language === "bn" && bn) {
    return bn;
  }

  return typeof children === "string" ? t(children) : children;
}

export function LocalizedNav(props: ComponentProps<"nav">) {
  const { t } = useLanguage();
  return <nav {...props} aria-label={t(props["aria-label"] ?? "")} />;
}

export function LocalizedSection(props: ComponentProps<"section">) {
  const { language } = useLanguage();
  return <section {...props} lang={language} />;
}

export function BengaliLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href="/bengali/" lang="bn" className={className}>
      {children}
    </Link>
  );
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { language, ready } = useLanguage();
  const next = language === "bn" ? "en" : "bn";
  const router = useRouter();
  const path = usePathname();

  const base = ["/404.html", "/_not-found", "/404"].includes(
    englishPath(path).replace(/\/$/, ""),
  )
    ? "/"
    : englishPath(path);

  const href = next === "bn" ? bengaliPath(base) : base;

  const label = (
    <>
      <span aria-hidden="true">⇄</span> {next === "en" ? "English" : "বাংলা"}
    </>
  );

  if (!ready) {
    return (
      <Link
        href={href}
        prefetch={false}
        className={className}
        lang={next}
        hrefLang={next}
      >
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      lang={next}
      onClick={() => router.push(href, { scroll: false })}
    >
      {label}
    </button>
  );
}
