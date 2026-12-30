import { siteConfig } from "@/lib/site-config";

import {
  BsFacebook,
  BsInstagram,
  BsLinkedin,
  BsTiktok,
  BsTwitterX,
} from "react-icons/bs";

import { T } from "./language";

const profiles = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/fairanchor.paralegal.services/",
    Icon: BsInstagram,
  },
  {
    label: "LinkedIn — Syed Monzur Ali",
    href: "https://www.linkedin.com/in/syed-monzur-ali-30379898/",
    Icon: BsLinkedin,
  },
  { label: "X", href: "https://x.com/FairAnchor", Icon: BsTwitterX },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1FWoBos8rf/?mibextid=wwXIfr",
    Icon: BsFacebook,
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@fairanchor.paralegal",
    Icon: BsTiktok,
  },
];

export function SocialLinks() {
  return (
    <nav className="social-links" aria-labelledby="social-title">
      <strong className="footer-label" id="social-title">
        <T>Follow us</T>
      </strong>
      <ul>
        {profiles.map(({ label, href, Icon }) => (
          <li key={href}>
            <a
              href={href}
              rel="noreferrer"
              title={`${label} — ${siteConfig.displayName}`}
            >
              <Icon size={20} aria-hidden="true" />
              <span className="sr-only">
                <T>{label}</T> — {siteConfig.displayName}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
