import { PageFrame } from "@/components/page-frame";
import { ButtonLink } from "@/components/ui";
export default function NotFound() {
  return (
    <PageFrame
      eyebrow="404"
      title="This page isn’t here."
      intro="Use the navigation to find a service or return to the homepage."
    >
      <ButtonLink href="/">Back to home</ButtonLink>
    </PageFrame>
  );
}
