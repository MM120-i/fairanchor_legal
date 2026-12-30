import { measurementSettings } from "./measurement";
import rawConfig from "../../config/site.json";
import type { ContactMode } from "./contact-validation";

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
const address = `${office.streetAddress}, ${office.addressLocality}, ${office.addressRegion} ${office.postalCode}`;
const notary = rawConfig.notary_enabled && rawConfig.notary_verified;

const contactMode: ContactMode =
  process.env.SITE_RELEASE === "public" && process.env.CONTACT_MODE === "live"
    ? "live"
    : process.env.CONTACT_MODE === "test" && process.env.NETLIFY !== "true"
      ? "test"
      : "off";

const hoursParts = [
  rawConfig.hours,
  rawConfig.appointment_note,
  rawConfig.holiday_note.trim(),
].filter(Boolean);

export const siteConfig = {
  measurement: measurementSettings(
    rawConfig,
    process.env.SITE_RELEASE === "public",
  ),
  responseTime: rawConfig.response_time.trim(),
  responseTimeBn: rawConfig.response_time_bn.trim(),
  terms: rawConfig.terms,
  privacyDates:
    rawConfig.approvals.privacy === true
      ? {
          effective: rawConfig.privacy_effective_date,
          updated: rawConfig.privacy_last_updated,
        }
      : null,
  contactMode,
  localEmail:
    process.env.NODE_ENV === "development" &&
    process.env.FAIRANCHOR_LOCAL_EMAIL === "1",
  isPublic: process.env.SITE_RELEASE === "public",
  displayName: rawConfig.firm_name,
  tagline: rawConfig.tagline,
  solePractitioner: rawConfig.sole_practitioner_statement.trim(),
  serviceArea: rawConfig.service_area,
  serviceAreaStatement: `Serving ${new Intl.ListFormat("en-CA").format(rawConfig.service_area.map((place) => (place === "Greater Toronto Area" ? "the " + place : place)))}.`,
  websiteUrl: publicOrigin(rawConfig.website_url),
  // A draft address must not become a working link by accident.
  email:
    rawConfig.email_verified === true &&
    rawConfig.approvals.business_details &&
    isBusinessEmail(rawConfig.business_email)
      ? rawConfig.business_email
      : null,
  phone: rawConfig.business_phone,
  phoneNumber: rawConfig.business_phone.replace(/[^+0-9]/g, ""),
  addressBn: rawConfig.address_bn,
  postalAddress: office,
  address,
  mapUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`,
  receivesClients: rawConfig.receives_clients_in_person === true,
  hoursParts,
  hours: hoursParts.join(", "),
  languages: rawConfig.languages.join(" and "),
  languageNames: rawConfig.languages,
  consultationMinutes: rawConfig.consultation_minutes,
  onePerMatter: rawConfig.one_consultation_per_matter === true,
  fees: rawConfig.fees,
  notary,
  logo: notary ? "/images/fairanchor-logo.webp" : null,
};
