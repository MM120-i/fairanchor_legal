"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  createContext,
  use,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type ComponentProps,
} from "react";

type Language = "en" | "bn";
const storageKey = "fairanchor.language";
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
  choose: (language: Language) => void;
} | null>(null);

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

function readPreference() {
  try {
    const saved = localStorage.getItem(storageKey);

    if (saved === "bn" || saved === "en") {
      return saved;
    }
  } catch {}
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const ready = useSyncExternalStore(subscribe, client, server);
  const [selected, setSelected] = useState<Language>();

  const [initial] = useState<Language>(() =>
    /^\/bengali\/?$/.test(path) ? "bn" : "en",
  );

  const language = selected ?? ((ready && readPreference()) || initial);
  const dictionary = language === "bn" ? use(loadBengali()) : null;

  const t = dictionary
    ? (text: string) => translate(dictionary, text)
    : identity;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function choose(next: Language) {
    setSelected(next);

    try {
      localStorage.setItem(storageKey, next);
    } catch {}
  }

  return (
    <LanguageContext.Provider value={{ language, ready, t, choose }}>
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
  const { choose } = useLanguage();

  return (
    <Link
      href="/bengali/"
      lang="bn"
      className={className}
      onNavigate={() => choose("bn")}
    >
      {children}
    </Link>
  );
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { language, ready, choose } = useLanguage();
  const next = language === "bn" ? "en" : "bn";

  const label = (
    <>
      <span aria-hidden="true">⇄</span> {next === "en" ? "English" : "বাংলা"}
    </>
  );

  if (!ready) {
    return (
      <Link
        href={next === "en" ? "/" : "/bengali/"}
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
      onClick={() => choose(next)}
    >
      {label}
    </button>
  );
}
