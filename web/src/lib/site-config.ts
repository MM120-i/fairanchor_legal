import rawConfig from "../../../config/site.json";

type SiteConfig = {
  dummyData: boolean;
  displayName: string;
  serviceArea: readonly string[];
};

if (typeof rawConfig.dummy_data !== "boolean")
  throw new Error("Site config requires a boolean dummy_data value.");

if (
  !Array.isArray(rawConfig.service_area) ||
  !rawConfig.service_area.every((area) => typeof area === "string")
) {
  throw new Error("Site config requires a list of service areas");
}

export const siteConfig: SiteConfig = {
  dummyData: rawConfig.dummy_data,
  displayName: "FairAnchor",
  serviceArea: rawConfig.service_area,
};
