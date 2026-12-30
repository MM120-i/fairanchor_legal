type Settings = {
  approvals: { privacy: boolean };
  ga4_measurement_id: string;
  search_console_verification: string;
};

export function measurementSettings(site: Settings, isPublic: boolean) {
  if (!isPublic || site.approvals.privacy !== true)
    return { ga4: "", verification: "" };

  const ga4 = site.ga4_measurement_id.trim();
  const verification = site.search_console_verification.trim();

  if (ga4 && !/^G-[A-Z0-9]{4,20}$/.test(ga4))
    throw new Error("Expected a GA4 measurement ID.");

  if (verification && !/^[A-Za-z0-9_-]{1,256}$/.test(verification))
    throw new Error("Use only the Search Console verification content value.");

  return { ga4, verification };
}
