import rawConfig from "../../../config/site.json";
import {
  isBusinessEmail,
  publicOrigin,
  validatePublication,
} from "./publication";

const errors = validatePublication(rawConfig, process.env.SITE_RELEASE);

if (errors.length > 0) throw new Error(errors.join("\n"));

export const siteConfig = {
  isPublic: process.env.SITE_RELEASE === "public",
  displayName: rawConfig.firm_name,
  serviceArea: rawConfig.service_area,
  websiteUrl: publicOrigin(rawConfig.website_url),
  // A draft address must not become a working link by accident.
  email:
    rawConfig.approvals.business_details &&
    isBusinessEmail(rawConfig.business_email)
      ? rawConfig.business_email
      : null,
  phone: rawConfig.business_phone as string | null,
  address: rawConfig.address as string | null,
  hours: rawConfig.hours as string | null,
};
