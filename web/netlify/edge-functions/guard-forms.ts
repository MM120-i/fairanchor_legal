import type { Config, Context } from "@netlify/edge-functions";

// Netlify Forms can accept a POST on any page. This static site only
// accepts visitor POSTs through the validated contact handler.
export const config = {
  path: "/*",
  excludedPath: "/contact/submit/",
  method: "POST",
} satisfies Config;

export default function guardForms(request: Request, context: Context) {
  // Only the signed delivery webhook accepts JSON. Never forward form posts here.
  if (
    new URL(request.url).pathname === "/.netlify/functions/inquiry-delivery" &&
    request.headers.get("content-type")?.split(";")[0] === "application/json"
  ) {
    return context.next();
  }

  return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
}
