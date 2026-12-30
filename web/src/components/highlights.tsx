import { LocalizedLink as Link, T, LocalizedNav } from "@/components/language";
import { siteConfig } from "@/lib/site-config";
import { Container } from "./ui";

const icons = {
  scales: (
    <>
      <path d="M24 10v30M13 42h22M17 39h14M6 16l15-5m6 0 15 5M10 15 3 30h14L10 15m28 0-7 15h14l-7-15" />
      <path
        d="M3 30a7.5 6 0 0 0 14 0m14 0a7.5 6 0 0 0 14 0"
        fill="currentColor"
      />
      <circle cx="24" cy="8" r="3" />
    </>
  ),
  messages: (
    <>
      <path d="M33 24a5 5 0 0 1-5 5H16l-9 7v-7a5 5 0 0 1-4-5V11a5 5 0 0 1 5-5h20a5 5 0 0 1 5 5z" />
      <path d="M37 16h3a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5v6l-8-6H21a5 5 0 0 1-5-5M11 15h14m-14 6h9" />
    </>
  ),
  calendar: (
    <>
      <rect x="5" y="8" width="38" height="34" rx="4" />
      <path d="M5 18h38M15 4v8m18-8v8M16 30l5 5 11-11" />
    </>
  ),
  document: (
    <>
      <path d="M12 4h17l10 10v30H9V4h3m16 0v11h11M16 22h16M16 29h16M16 36h9" />
    </>
  ),
  location: (
    <>
      <path d="M39 19c0 11-15 25-15 25S9 30 9 19a15 15 0 1 1 30 0Z" />
      <circle cx="24" cy="19" r="5.5" />
    </>
  ),
};

const home = [
  [
    "document",
    "How it works",
    "What to expect from your first call.",
    "/how-it-works/",
  ],
  [
    "calendar",
    "Fees & consultations",
    "Compare hourly and flat fees",
    "/fees/",
  ],
  [
    "messages",
    "Common questions",
    "What to bring and how to get started.",
    "/faqs/",
  ],
] as const;

const about = [
  [
    "scales",
    "Licensed paralegal",
    "Meet Syed Monzur Ali, MBA.",
    "#syed-monzur-ali",
  ],
  [
    "messages",
    "English & Bengali",
    "Speak in the language you prefer.",
    "/bengali/",
  ],
  [
    "location",
    "Based in Scarborough",
    siteConfig.serviceAreaStatement,
    "#location",
  ],
] as const;

export function Highlights({ page }: { page: "home" | "about" }) {
  return (
    <div className="highlights">
      <Container>
        <LocalizedNav aria-label="Helpful information">
          {(page === "about" ? about : home).map(
            ([icon, title, copy, href]) => (
              <Link href={href} key={href} prefetch={false}>
                <svg
                  aria-hidden="true"
                  width="48"
                  height="48"
                  viewBox="0 0 48 48"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {icons[icon]}
                </svg>
                <div>
                  <strong>
                    <T>{title}</T>
                  </strong>
                  <span>
                    <T>{copy}</T>
                  </span>
                </div>
              </Link>
            ),
          )}
        </LocalizedNav>
      </Container>
    </div>
  );
}
