import { siteConfig } from "@/lib/site-config";

export function EmailContact() {
  if (!siteConfig.email) {
    return <p className="notice">[Business email pending confirmation]</p>;
  }

  return (
    <div>
      <a
        className="text-link break-all"
        href={`mailto:${encodeURIComponent(siteConfig.email)}`}
      >
        {siteConfig.email}
      </a>
      <p className="text-sm text-muted mt-3">
        Opens your email app. You can also copy the address into your email
        service.
      </p>
    </div>
  );
}
