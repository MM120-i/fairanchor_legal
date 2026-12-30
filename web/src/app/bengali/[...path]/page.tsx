import descriptions from "@/lib/bn-descriptions.json";
import About from "@/app/about/page";
import Accessibility from "@/app/accessibility/page";
import Contact from "@/app/contact/page";
import Disclaimer from "@/app/disclaimer/page";
import Faqs from "@/app/faqs/page";
import Fees from "@/app/fees/page";
import HowItWorks from "@/app/how-it-works/page";
import Privacy from "@/app/privacy/page";
import Services from "@/app/services/page";
import Terms from "@/app/terms/page";
import ServicePage from "@/app/services/[slug]/page";
import dictionary from "@/lib/bn.json";
import { services } from "@/lib/services";
import { sitePaths, pageMetadata } from "@/lib/seo";
import { bengaliPath } from "@/lib/locales";
import { notFound } from "next/navigation";

const pages = {
  about: {
    Page: About,
    title: "About FairAnchor",
  },
  accessibility: {
    Page: Accessibility,
    title: "Accessibility and accommodations",
  },
  contact: {
    Page: Contact,
    title: "Contact FairAnchor in Scarborough",
  },
  disclaimer: {
    Page: Disclaimer,
    title: "Legal disclaimer",
  },
  faqs: {
    Page: Faqs,
    title: "Frequently asked questions",
  },
  fees: {
    Page: Fees,
    title: "Fees & consultations",
  },
  "how-it-works": {
    Page: HowItWorks,
    title: "How your first consultation works",
  },
  privacy: {
    Page: Privacy,
    title: "Website privacy notice",
  },
  services: {
    Page: Services,
    title: "Paralegal and notary services",
  },
  terms: {
    Page: Terms,
    title: "Website terms",
  },
};

type Props = { params: Promise<{ path: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return sitePaths
    .filter((path) => path !== "/")
    .map((path) => ({ path: path.slice(1, -1).split("/") }));
}

function resolvePage(parts: string[]) {
  const [key, slug] = parts;

  if (parts.length === 1 && Object.hasOwn(pages, key))
    return pages[key as keyof typeof pages];

  const service = services.find((item) => item.slug === slug);

  if (parts.length !== 2 || key !== "services" || !service) {
    notFound();
  }

  return {
    Page: () => <ServicePage params={Promise.resolve({ slug })} />,
    title: service.title,
  };
}

function translated(key: string) {
  const value = (dictionary as Record<string, string>)[key];

  if (!value) {
    throw new Error("Missing Bengali metadata for " + key);
  }

  return value;
}

export async function generateMetadata({ params }: Props) {
  const { path } = await params;
  const { title } = resolvePage(path);
  const description = (descriptions as Record<string, string>)[path.join("/")];

  if (!description)
    throw new Error("Missing Bengali description for " + path.join("/"));

  return pageMetadata(
    translated(title),
    description,
    bengaliPath("/" + path.join("/") + "/"),
    "bn_CA",
  );
}

export default async function BengaliPage({ params }: Props) {
  const { Page } = resolvePage((await params).path);
  return <Page />;
}
