export type PublicSiteConfig = {
  content_status: string;
  firm_name: string;
  website_url: string | null;
  business_email: string | null;
  business_phone: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  hours: string;
  languages: string[];
  service_area: string[];
  notary_enabled: boolean;
  notary_verified: boolean;
  approvals: {
    business_details: boolean;
    content: boolean;
    privacy: boolean;
    delivery: boolean;
    deployment: boolean;
  };
};

function isPublicHostname(hostname: string): boolean {
  return (
    hostname.includes(".") &&
    !/^(?:\d{1,3}\.){3}\d{1,3}$/.test(hostname) &&
    !/(^|\.)(localhost|local|test|invalid|example)$/.test(hostname) &&
    !/(^|\.)example\.(com|net|org)$/.test(hostname)
  );
}

export function isBusinessEmail(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(
      value,
    )
  ) {
    return false;
  }

  return isPublicHostname(value.split("@")[1].toLowerCase());
}

export function publicOrigin(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      url.protocol !== "https:" ||
      !isPublicHostname(url.hostname) ||
      url.username ||
      url.password ||
      url.port ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    ) {
      return null;
    }

    return url.origin;
  } catch {
    return null;
  }
}

export function validatePublication(
  config: PublicSiteConfig,
  release: string | undefined,
): string[] {
  const errors: string[] = [];

  if (release && release !== "preview" && release !== "public") {
    errors.push("SITE_RELEASE must be preview or public.");
  }

  if (!["draft", "approved"].includes(config.content_status)) {
    errors.push("content_status must be draft or approved.");
  }

  if (release !== "public") return errors;

  if (config.content_status !== "approved") {
    errors.push("Public build blocked: content is still a draft.");
  }

  if (
    !config.firm_name.trim() ||
    /pending|placeholder|\[|\]/i.test(config.firm_name)
  ) {
    errors.push("A verified public firm name is required.");
  }

  if (!publicOrigin(config.website_url)) {
    errors.push(
      "A verified HTTPS website origin is required (no placeholder domains).",
    );
  }

  if (!isBusinessEmail(config.business_email)) {
    errors.push("A verified business email is required.");
  }

  if (
    !/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(
      config.business_phone?.replace(/[\s().-]/g, "") ?? "",
    )
  ) {
    errors.push("Provide the Canadian business phone number including +1.");
  }

  const address = config.address;

  if (
    !address?.streetAddress?.trim() ||
    !address.addressLocality?.trim() ||
    !address.addressRegion?.trim() ||
    address.addressCountry !== "CA" ||
    !/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/i.test(address.postalCode)
  ) {
    errors.push("Provide a complete Canadian office address and postal code.");
  }

  if (
    !config.hours?.trim() ||
    !config.languages?.length ||
    config.languages.some((name) => !name.trim())
  ) {
    errors.push("Confirm appointment availability and service languages.");
  }

  if (
    !config.service_area.length ||
    config.service_area.some((area) => !area.trim())
  ) {
    errors.push("Approved service areas are required.");
  }

  for (const approval of [
    "business_details",
    "content",
    "privacy",
    "delivery",
    "deployment",
  ] as const) {
    if (config.approvals[approval] !== true)
      errors.push(`Approval required: ${approval}.`);
  }

  if (
    (config.notary_enabled || /\bnotar(?:y|ies)\b/i.test(config.firm_name)) &&
    !config.notary_verified
  ) {
    errors.push("Notary claims require verified appointment.");
  }

  return errors;
}
