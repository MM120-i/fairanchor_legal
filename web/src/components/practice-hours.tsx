import { Fragment } from "react";
import { T } from "@/components/language";
import { siteConfig } from "@/lib/site-config";

export function PracticeHours() {
  return siteConfig.hoursParts.map((part, index) => (
    <Fragment key={part}>
      {index > 0 && ", "}
      <T>{part}</T>
    </Fragment>
  ));
}
