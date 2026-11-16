import { Container } from "@/components/ui";
import { siteConfig } from "@/lib/site-config";
import Link from "next/link";

export const DevelopmentBanner = () => {
  return (
    <div className="border-b border-gold bg-[#f3e8c5] py-2">
      <Container>
        <p className="text-center text-sm font-semibold text-navy">
          DEVELOPMENT PREVIEW —{" "}
          {siteConfig.dummyData
            ? "DUMMY DATA — DO NOT PUBLISH"
            : "NOT APPROVED FOR PUBLIC RELEASE"}
        </p>
      </Container>
    </div>
  );
};

export const SiteHeader = () => {
  return (
    <header className="border-b border-line">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-6">
        <Link
          href={"/"}
          aria-label={`${siteConfig.displayName} home`}
          className="font-display text-3xl font-bold tracking-tight text-navy"
        >
          Fair<span className="font-normal">Anchor</span>
          <span aria-hidden="true" className="mt-1 block h-0.5 w-12 bg-gold" />
        </Link>

        <nav aria-label="Preview navigation">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <li>
              <Link
                href={"/#design"}
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Design
              </Link>
            </li>

            <li>
              <Link
                href={"/#components"}
                className="inline-flex min-h-11 items-center hover:underline"
              >
                Components
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
};

export const SiteFooter = () => {
  return (
    <footer className="border-t border-line py-8">
      <Container className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-xl text-navy">
          {siteConfig.displayName}
        </p>
        <p className="max-w-lg text-sm text-muted">
          Development preview only. This site does not accept inquiries or provide
          legal advice.
        </p>
      </Container>
    </footer>
  );
};
