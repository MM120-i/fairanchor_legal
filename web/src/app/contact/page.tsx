import { PageFrame } from "@/components/page-frame";
import { InquiryForm } from "@/components/inquiry-form";
export const metadata = {
  title: "Contact & request a consultation",
  description:
    "Contact FairAnchor. Preliminary inquiry preview; real submissions are not yet available.",
};
export default function Page() {
  return (
    <PageFrame
      eyebrow="Contact"
      title="Let’s take the first step."
      intro="A brief outline is enough to begin. This preview is currently limited to fictional test inquiries."
    >
      <div className="split">
        <InquiryForm />
        <aside className="side-note">
          <h2 className="text-2xl">Contact details</h2>
          <dl>
            <dt>Phone</dt>
            <dd>[Business phone pending]</dd>
            <dt>Email</dt>
            <dd>[Business email pending]</dd>
            <dt>Office</dt>
            <dd>[Address pending confirmation]</dd>
            <dt>Hours</dt>
            <dd>[Office hours pending]</dd>
          </dl>
          <h3>Scarborough / Toronto</h3>
          <p>
            Proposed service area. No appointment availability or response time
            is promised in this preview.
          </p>
          <p>
            Do not use this test form for real deadlines or confidential
            information.
          </p>
        </aside>
      </div>
    </PageFrame>
  );
}
