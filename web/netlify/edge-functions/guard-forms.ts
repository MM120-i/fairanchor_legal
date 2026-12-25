import type { Config } from "@netlify/edge-functions";

// Netlify Forms can accept a POST on any page. This static site only
// accepts visitor POSTs through the validated contact handler.
export const config = {
  path: "/*",
  excludedPath: "/contact/submit/",
  method: "POST",
} satisfies Config;

export default function guardForms() {
  return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
}
