import type { Config, Context } from "@netlify/edge-functions";
import { getDeployStore } from "@netlify/blobs";
import site from "../../config/site.json" with { type: "json" };

import {
  publicOrigin,
  validatePublication,
  type PublicSiteConfig,
} from "../../src/lib/publication.ts";

import { catalog } from "../../src/lib/service-catalog.ts";
import { validateContact } from "../../src/lib/contact-validation.ts";
import { verifyTurnstile } from "../lib/turnstile.ts";

export const config = {
  path: "/contact/submit/",
  method: "POST",
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ["ip", "domain"] },
} satisfies Config;

const fields = [
  "form-name",
  "submission_id",
  "name",
  "email",
  "service",
  "phone",
  "preferred",
  "court",
  "next_date",
  "topic",
  "message",
  "consent",
  "bot-field",
];

const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

const maxBytes = 32000;

function result(status: number) {
  return Response.json(
    { received: status === 200 },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

// Bound chunked requests too, even when Content-Length is missing.
async function readFields(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) {
    return null;
  }

  const reader = request.body?.getReader();

  if (!reader) {
    return null;
  }

  const bytes = new Uint8Array(maxBytes);
  let length = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    if (length + value.length > maxBytes) {
      await reader.cancel();
      return null;
    }

    bytes.set(value, length);
    length += value.length;
  }

  const encoded = new TextDecoder("utf-8", { fatal: true }).decode(
    bytes.subarray(0, length),
  );
  // URLSearchParams alone silently replaces malformed percent-encoded UTF-8.
  decodeURIComponent(encoded);
  return new URLSearchParams(encoded);
}

// The local email server shares the same input checks as the hosted form.
export async function parseInquiry(
  request: Request,
  mode: "test" | "live",
  settings: PublicSiteConfig = site,
) {
  const url = new URL(request.url);

  if (
    request.method !== "POST" ||
    url.pathname !== config.path ||
    url.search ||
    request.headers.get("origin") !== url.origin ||
    (request.headers.has("sec-fetch-site") &&
      request.headers.get("sec-fetch-site") !== "same-origin")
  ) {
    return result(403);
  }

  if (
    request.headers.has("content-encoding") ||
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/x-www-form-urlencoded"
  ) {
    return result(415);
  }

  const data = await readFields(request).catch(() => undefined);

  if (data === undefined) {
    return result(400);
  }

  if (!data) {
    return result(413);
  }

  const expected =
    mode === "live" ? [...fields, "cf-turnstile-response"] : fields;

  if (
    data.size !== expected.length ||
    expected.some((key) => !data.has(key)) ||
    data.get("bot-field") ||
    data.get("form-name") !== "fairanchor-" + mode
  ) {
    return result(422);
  }

  const id = data.get("submission_id")!;

  const contact = {
    name: data.get("name")!,
    email: data.get("email")!,
    phone: data.get("phone")!,
    preferred: data.get("preferred")!,
    court: data.get("court")!,
    nextDate: data.get("next_date")!,
    subject: data.get("topic")!,
    service: data.get("service")!,
    message: data.get("message")!,
    consent: data.get("consent") === "yes",
  };

  const services = catalog
    .filter(
      (s) =>
        s.group !== "notary" ||
        (settings.notary_enabled && settings.notary_verified),
    )
    .map(({ slug, title }) => ({ slug, title }));

  services.push({ slug: "general", title: "General inquiry / Not sure" });

  if (
    !uuid.test(id) ||
    Object.keys(
      validateContact(
        contact,
        services.map((s) => s.slug),
        mode,
      ),
    ).length
  ) {
    return result(422);
  }

  const service = services.find((s) => s.slug === contact.service);

  if (!service) {
    return result(422);
  }

  // Use the server's mode and service title, never a visitor-supplied label.
  for (const key of ["name", "email", "phone", "court", "topic", "message"]) {
    data.set(key, data.get(key)!.trim());
  }

  data.set("inquiry_mode", mode);
  data.set("service_title", service.title);
  return data;
}

type ReceiptStore = Pick<ReturnType<typeof getDeployStore>, "set" | "get">;

export async function receive(
  request: Request,
  context: Pick<Context, "next" | "deploy">,
  mode: string | undefined,
  openStore: () => ReceiptStore,
  settings: PublicSiteConfig = site,
  turnstileSecret?: string,
) {
  const url = new URL(request.url);

  if (
    context.deploy.context !== "production" ||
    (mode !== "test" && mode !== "live")
  ) {
    return result(403);
  }

  if (
    mode === "live" &&
    (validatePublication(settings, "public").length ||
      url.origin !== publicOrigin(settings.website_url))
  ) {
    return result(403);
  }

  const data = await parseInquiry(request, mode, settings);

  if (data instanceof Response) {
    return data;
  }

  if (mode === "live") {
    const token = data.get("cf-turnstile-response")!;
    data.delete("cf-turnstile-response");
    if (!(await verifyTurnstile(token, url.hostname, turnstileSecret))) {
      return result(403);
    }
  }

  const id = data.get("submission_id")!;

  // Claim once per deploy. Never resend a submission of uncertain status.
  // Only random IDs and status strings go into this store.
  try {
    const store = openStore();
    const key = mode + "/" + id;
    const claim = await store.set(key, "pending", { onlyIfNew: true });

    if (!claim.modified) {
      return result(
        (await store.get(key, { type: "text" })) === "received" ? 200 : 409,
      );
    }

    const headers = new Headers(request.headers);
    headers.delete("content-length");

    headers.set(
      "content-type",
      "application/x-www-form-urlencoded;charset=UTF-8",
    );

    const downstream = await context.next(
      new Request(request, { headers, body: data.toString() }),
    );

    if (
      !downstream.ok ||
      downstream.redirected ||
      (downstream.url && new URL(downstream.url).origin !== url.origin)
    ) {
      return result(502);
    }

    await store.set(key, "received");
    return result(200);
  } catch {
    return result(503);
  }
}

export default async function contact(request: Request, context: Context) {
  // Test submissions are strictly local, even with a stale hosted variable.
  if (Netlify.env.get("CONTACT_MODE") !== "live") {
    return result(403);
  }

  return receive(
    request,
    context,
    "live",
    () => getDeployStore({ name: "contact-receipts", consistency: "strong" }),
    site,
    Netlify.env.get("TURNSTILE_SECRET_KEY"),
  );
}
