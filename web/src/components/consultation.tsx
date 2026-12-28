import { T } from "./language";
import { ButtonLink } from "./ui";
import { siteConfig } from "@/lib/site-config";

const minutes = siteConfig.consultationMinutes;
const minutesBn = minutes.toLocaleString("bn-BD");

export function ConsultationLink({
  className,
  variant,
}: {
  className?: string;
  variant?: "primary" | "secondary";
}) {
  return (
    <ButtonLink href="/contact/" className={className} variant={variant}>
      <T bn={`বিনামূল্যে ${minutesBn} মিনিটের পরামর্শের সময় নিন`}>
        {`Book a free ${minutes}-minute consultation`}
      </T>
    </ButtonLink>
  );
}

export function ConsultationDetails() {
  return (
    <>
      <T
        bn={`প্রথম ${minutesBn} মিনিটের পরামর্শ বিনামূল্যে। এরপর সেবা নেওয়ার বাধ্যবাধকতা নেই।`}
      >
        {`Your initial ${minutes}-minute consultation is free, with no obligation to proceed.`}
      </T>{" "}
      <T>
        {siteConfig.receivesClients
          ? "Meet by phone, online or in person by appointment."
          : "Meet by phone or online."}
      </T>{" "}
      <T>
        We discuss whether we can help and what to do next. We must check for
        conflicts of interest before advising you on the merits of your matter.
      </T>
      {siteConfig.onePerMatter && (
        <>
          {" "}
          <T>One free consultation is available per matter.</T>
        </>
      )}
    </>
  );
}
