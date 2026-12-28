import { PractitionerPortrait } from "./practitioner-portrait";
import { siteConfig } from "@/lib/site-config";
import { Container } from "./ui";
import { LocalizedLink as Link, T } from "./language";

export function AboutPreview() {
  return (
    <section className="section about-band">
      <Container className="about-preview">
        <PractitionerPortrait />
        <div>
          <p className="eyebrow">
            <T>About FairAnchor</T>
          </p>
          <h2>
            <T>Meet Syed Monzur Ali, MBA</T>
          </h2>
          <p className="lead">
            <T>Syed is a licensed paralegal</T>
            <T>{siteConfig.notary && " and notary public"}</T>
            <T>
              {
                " serving Toronto and the Greater Toronto Area from Scarborough."
              }
            </T>
          </p>
          <p>
            <T>Meet by phone or online. Consultations are available in</T>{" "}
            <T>{siteConfig.languages}</T>
            <T>.</T>
          </p>
          <Link className="text-link" href="/about/">
            <T>About the practice</T> <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
