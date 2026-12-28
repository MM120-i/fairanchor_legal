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
    description:
      "Paralegal and notary services in Scarborough, with clear advice and personal attention for clients across Toronto and the GTA.",
  },
  accessibility: {
    Page: Accessibility,
    title: "Accessibility and accommodations",
    description:
      "We want everyone to be able to find information and contact the practice in English or Bengali.",
  },
  contact: {
    Page: Contact,
    title: "Contact FairAnchor in Scarborough",
    description: "Meet by phone or online.",
  },
  disclaimer: {
    Page: Disclaimer,
    title: "Legal disclaimer",
    description:
      "This website provides general information. For legal advice about your situation, speak with a licensed legal professional who can review the facts.",
  },
  faqs: {
    Page: Faqs,
    title: "Frequently asked questions",
    description: "A few useful answers before you get in touch.",
  },
  fees: {
    Page: Fees,
    title: "Fees & consultations",
    description:
      "We explain the work, fees and payment arrangements before you decide whether to proceed.",
  },
  "how-it-works": {
    Page: HowItWorks,
    title: "How your first consultation works",
    description:
      "We discuss whether we can help and what to do next. We must check for conflicts of interest before advising you on the merits of your matter.",
  },
  privacy: {
    Page: Privacy,
    title: "Website privacy notice",
    description: "How FairAnchor handles website visits and initial inquiries.",
  },
  services: {
    Page: Services,
    title: "Paralegal and notary services",
    description:
      "FairAnchor serves Toronto and the GTA from Scarborough. Choose a service to see what we can help with and what to have ready when you call.",
  },
  terms: {
    Page: Terms,
    title: "Website terms",
    description:
      "General information about using this website and contacting the practice.",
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
    description: service.intro,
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
  const { title, description } = resolvePage(path);

  return pageMetadata(
    translated(title),
    translated(description),
    bengaliPath("/" + path.join("/") + "/"),
    "bn_CA",
  );
}

export default async function BengaliPage({ params }: Props) {
  const { Page } = resolvePage((await params).path);
  return <Page />;
}
