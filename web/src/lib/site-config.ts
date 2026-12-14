import rawConfig from "../../../config/site.json";

import {
  isBusinessEmail,
  publicOrigin,
  validatePublication,
} from "./publication";

const errors = validatePublication(rawConfig, process.env.SITE_RELEASE);

if (errors.length > 0) {
  throw new Error(errors.join("\n"));
}

const office = rawConfig.address;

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
  alternateEmail:
    rawConfig.approvals.business_details &&
    isBusinessEmail(rawConfig.alternate_email)
      ? rawConfig.alternate_email
      : null,
  phone: rawConfig.business_phone,
  phoneNumber: rawConfig.business_phone.replace(/[^+0-9]/g, ""),
  postalAddress: office,
  address: `${office.streetAddress}, ${office.addressLocality}, ${office.addressRegion} ${office.postalCode}`,
  hours: rawConfig.hours,
  languages: rawConfig.languages.join(" and "),
  consultationMinutes: rawConfig.consultation_minutes,
  consultation: `Free ${rawConfig.consultation_minutes}-minute initial consultation`,
  hourlyRate: `C$${rawConfig.fees.hourly_cad}`,
  notary: rawConfig.notary_enabled && rawConfig.notary_verified,
};
