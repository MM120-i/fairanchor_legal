import type { Config, Context } from "@netlify/edge-functions";
import { getDeployStore } from "@netlify/blobs";
import site from "../../../config/site.json" with { type: "json" };

import {
  publicOrigin,
  validatePublication,
  type PublicSiteConfig,
} from "../../src/lib/publication.ts";

import { catalog } from "../../src/lib/service-catalog.ts";

import {
  fictionalContact,
  validateContact,
} from "../../src/lib/contact-validation.ts";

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

  return new URLSearchParams(
    new TextDecoder().decode(bytes.subarray(0, length)),
  );
}

type ReceiptStore = Pick<ReturnType<typeof getDeployStore>, "set" | "get">;

export async function receive(
  request: Request,
  context: Pick<Context, "next" | "deploy">,
  mode: string | undefined,
  openStore: () => ReceiptStore,
  settings: PublicSiteConfig = site,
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

  if (
    request.method !== "POST" ||
    url.pathname !== config.path ||
    url.search ||
    request.headers.get("origin") !== url.origin
  ) {
    return result(403);
  }

  if (
    request.headers.get("content-type")?.split(";")[0] !==
    "application/x-www-form-urlencoded"
  ) {
    return result(415);
  }

  const data = await readFields(request).catch(() => null);

  if (!data) {
    return result(413);
  }

  if (
    data.size !== fields.length ||
    fields.some((key) => !data.has(key)) ||
    data.get("bot-field") ||
    data.get("form-name") !== "fairanchor-" + mode
  ) {
    return result(422);
  }

  const id = data.get("submission_id")!;

  const contact = {
    name: data.get("name")!,
    email: data.get("email")!,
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
    .map((s) => s.slug);

  if (
    !uuid.test(id) ||
    Object.keys(validateContact(contact, [...services, "general"])).length
  ) {
    return result(422);
  }

  if (
    mode === "test" &&
    Object.entries(fictionalContact).some(
      ([key, value]) => contact[key as keyof typeof fictionalContact] !== value,
    )
  ) {
    return result(422);
  }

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
  return receive(request, context, Netlify.env.get("CONTACT_MODE"), () =>
    getDeployStore({ name: "contact-receipts", consistency: "strong" }),
  );
}
