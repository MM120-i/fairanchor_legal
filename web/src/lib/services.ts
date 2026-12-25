import { siteConfig } from "./site-config";
import { catalog } from "./service-catalog";
export type { Service } from "./service-catalog";

export const services = catalog.filter(
  (service) => service.group !== "notary" || siteConfig.notary,
);

export const practiceAreas = services.filter(
  (service) => service.group !== "traffic",
);
export const trafficServices = services.filter(
  (service) => service.group === "traffic",
);

// Group related notices together so links work in both directions.
const topicGroups = [
  ["speeding-tickets", "stunt-driving", "careless-driving"],
  ["careless-driving", "following-too-closely", "unsafe-lane-changes"],
  ["red-light-tickets", "improper-turns", "unsafe-lane-changes"],
  ["failure-to-report-collision", "failure-to-remain", "careless-driving"],
  ["suspended-licence", "driving-without-licence", "insurance-hta"],
  ["zero-blood-alcohol", "zero-drug-requirements", "driving-without-licence"],
  ["distracted-driving", "seatbelt-offences"],
  ["failure-to-stop-police", "stunt-driving"],
];

export function relatedTrafficTopics(slug: string) {
  const groups = topicGroups.filter((group) => group.includes(slug));
  return trafficServices.filter(
    (topic) =>
      topic.slug !== slug && groups.some((group) => group.includes(topic.slug)),
  );
}
