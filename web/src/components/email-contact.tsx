import { T } from "@/components/language";
import { siteConfig } from "@/lib/site-config";

export function EmailContact() {
  if (!siteConfig.email) {
    return (
      <p className="notice">
        <T>[Business email pending confirmation]</T>
      </p>
    );
  }

  return (
    <div>
      <a className="text-link" href={`mailto:${siteConfig.email}`}>
        {siteConfig.email}
      </a>
      <p className="text-sm text-muted mt-3">
        <T>
          {
            "Opens your email app. You can also copy the address into your email service."
          }
        </T>
      </p>
    </div>
  );
}
