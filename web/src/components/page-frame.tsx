import type { ReactNode } from "react";
import { ButtonLink, Container } from "@/components/ui";

export function PageFrame({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <>
      <section className="page-hero">
        <Container>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="lead">{intro}</p>
        </Container>
      </section>
      <section className="section">
        <Container>{children}</Container>
      </section>
    </>
  );
}
export function DraftNotice() {
  return (
    <p className="notice">
      Draft for review. Service scope, business details and wording require
      approval before publication.
    </p>
  );
}
export function ContactCTA() {
  return (
    <aside className="contact-panel">
      <div>
        <p className="eyebrow">A clear next step</p>
        <h2>Let’s start with a conversation.</h2>
        <p>
          Share a brief outline when inquiries open. No documents or sensitive
          details at this stage.
        </p>
      </div>
      <ButtonLink href="/contact">Request a consultation</ButtonLink>
    </aside>
  );
}
