import { NextResponse } from "next/server";
export const runtime = "nodejs";
const reply = (body: object, status: number) =>
  NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
export async function POST(request: Request) {
  // This bridge is deliberately local-only until real collection is approved.
  const url = new URL(request.url);
  if (
    process.env.VERCEL_ENV ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  )
    return reply({ error: "preview_only" }, 503);
  if (
    request.headers.get("origin") !==
    (process.env.APP_ORIGIN ?? "http://localhost:3000")
  )
    return reply({ error: "invalid_origin" }, 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply({ error: "json_required" }, 415);
  const key = request.headers.get("idempotency-key") ?? "";
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key)
  )
    return reply({ error: "invalid_key" }, 400);
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "invalid_body" }, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 4096) {
        await reader.cancel();
        return reply({ error: "too_large" }, 413);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    const raw: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
      return reply({ error: "invalid_body" }, 400);
    const { turnstile_token, ...payload } = raw as Record<string, unknown>;
    if (payload.website !== "")
      return reply({ error: "invalid_submission" }, 400);
    const token = process.env.DEV_API_TOKEN;
    if (!token || token.length < 32)
      return reply({ error: "service_not_configured" }, 503);
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (secret) {
      if (
        typeof turnstile_token !== "string" ||
        turnstile_token.length > 2048 ||
        !turnstile_token
      )
        return reply({ error: "verification_required" }, 400);
      const verification = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            secret,
            response: turnstile_token,
            idempotency_key: key,
          }),
          signal: AbortSignal.timeout(5000),
        },
      );
      const verdict = await verification.json();
      if (
        !verification.ok ||
        verdict.success !== true ||
        verdict.hostname !== url.hostname
      )
        return reply({ error: "verification_failed" }, 400);
    } else if (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
      return reply({ error: "verification_not_configured" }, 503);
    }
    const base = new URL(process.env.API_BASE_URL ?? "http://127.0.0.1:8001");
    if (!["127.0.0.1", "localhost", "[::1]"].includes(base.hostname))
      return reply({ error: "local_api_required" }, 503);
    const upstream = await fetch(new URL("/api/intake", base), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "Idempotency-Key": key,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
      redirect: "error",
    });
    if (upstream.status !== 202)
      return reply(
        { error: "submission_unconfirmed" },
        [400, 409, 413, 422, 429].includes(upstream.status)
          ? upstream.status
          : 503,
      );
    const body = await upstream.json();
    if (body.receipt_status !== "saved" || typeof body.reference !== "string")
      return reply({ error: "invalid_receipt" }, 503);
    return reply(
      {
        reference: body.reference,
        receipt_status: "saved",
        delivery_status: body.delivery_status,
      },
      202,
    );
  } catch (error) {
    return reply(
      {
        error:
          error instanceof SyntaxError
            ? "invalid_json"
            : "submission_unconfirmed",
      },
      error instanceof SyntaxError ? 400 : 503,
    );
  }
}
