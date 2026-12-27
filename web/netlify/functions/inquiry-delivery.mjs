import { getDeployStore } from "@netlify/blobs";
import { Webhook } from "svix";

const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/;

function result(status, delivered = false) {
  return Response.json(
    { delivered },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

// Keep only a delivery marker. Never log or persist the webhook payload.
export async function handleDelivery(request, store, secret) {
  if (!secret) {
    return result(503);
  }

  if (request.method === "GET") {
    const id = request.headers.get("X-Inquiry-ID");

    if (!id || !uuid.test(id)) {
      return result(400);
    }

    return result(200, (await store.get("delivery/" + id)) === "delivered");
  }

  if (request.method !== "POST") {
    return result(405);
  }

  let event;

  try {
    const payload = await request.text();
    new Webhook(secret).verify(payload, Object.fromEntries(request.headers));
    event = JSON.parse(payload);
  } catch {
    return result(403);
  }

  const id = event?.data?.tags?.inquiry_id;

  if (
    event?.type === "email.delivered" &&
    typeof id === "string" &&
    uuid.test(id) &&
    event.data.to?.length === 1 &&
    event.data.to[0] === "info@fairanchor.ca"
  ) {
    await store.set("delivery/" + id, "delivered");
  }

  return result(200);
}

export default async function delivery(request) {
  if (process.env.CONTACT_MODE !== "live") {
    return result(403);
  }

  try {
    return await handleDelivery(
      request,
      getDeployStore({ name: "contact-receipts", consistency: "strong" }),
      process.env.RESEND_WEBHOOK_SECRET,
    );
  } catch {
    return result(503);
  }
}
