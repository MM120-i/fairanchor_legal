import assert from "node:assert/strict";
import { test } from "node:test";
import { handleDelivery } from "../../netlify/functions/inquiry-delivery.mjs";

test("an unsigned event cannot turn an accepted inquiry into a delivery", async () => {
  const id = crypto.randomUUID();
  const store = new Map([[id, "received"]]);
  const url = "https://example.com/";
  const secret = "whsec_" + Buffer.from(crypto.randomUUID()).toString("base64");

  const event = new Request(url, {
    method: "POST",
    body: JSON.stringify({
      type: "email.delivered",
      data: { tags: { inquiry_id: id }, to: ["info@fairanchor.ca"] },
    }),
  });

  assert.equal((await handleDelivery(event, store, secret)).status, 403);
  const query = new Request(url, { headers: { "X-Inquiry-ID": id } });
  const pending = await handleDelivery(query, store, secret);
  assert.deepEqual(await pending.json(), { delivered: false });
  assert.equal(pending.headers.get("cache-control"), "no-store");
  assert.equal((await handleDelivery(query, store, "")).status, 503);
  assert.equal(store.size, 1);
});
