import { siteConfig } from "@/lib/site-config";
import { T } from "@/components/language";
import { PageFrame } from "@/components/page-frame";
import { ButtonLink } from "@/components/ui";

export const metadata = { title: `404 | ${siteConfig.displayName}` };

export default function NotFound() {
  return (
    <PageFrame
      eyebrow="404"
      title="This page isn’t here."
      intro="Use the navigation to find a service or return to the homepage."
    >
      <ButtonLink href="/">
        <T>Back to home</T>
      </ButtonLink>
    </PageFrame>
  );
}
