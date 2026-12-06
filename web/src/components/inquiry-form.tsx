"use client";
import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Script from "next/script";
import { services } from "@/lib/services";

type Pending = { key: string; payload: Record<string, unknown> };
export function InquiryForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const submission = useRef<Pending | null>(null);
  const status = useRef<HTMLDivElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || saved) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!submission.current) {
      submission.current = {
        key: crypto.randomUUID(),
        payload: {
          first_name: "Fictional",
          last_name: "Example",
          email: "fictional@example.invalid",
          city: data.get("city"),
          matter_type: data.get("matter_type"),
          message: data.get("message"),
          consent: data.get("consent") === "on",
          website: data.get("website") ?? "",
        },
      };
    }
    setPending(true);
    setBusy(true);
    setMessage("");
    try {
      const result = await fetch("/api/inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": submission.current.key,
        },
        body: JSON.stringify({
          ...submission.current.payload,
          turnstile_token: data.get("cf-turnstile-response") ?? "",
        }),
        signal: AbortSignal.timeout(15000),
      });
      const body = await result.json();
      if (result.status === 202 && typeof body.reference === "string") {
        setSaved(true);
        setMessage(
          `Test inquiry saved. Reference: ${body.reference}. Delivery is queued for the mock system; this is not a real consultation request.`,
        );
      } else if (result.status === 422 || result.status === 400) {
        submission.current = null;
        setPending(false);
        setMessage(
          "Check the fields and test-data acknowledgement, then try again.",
        );
      } else {
        setMessage(
          result.status === 429
            ? "Too many requests. Wait a minute, then retry the same inquiry."
            : "Receipt could not be confirmed. Your details are kept on this page. Retry the same inquiry to avoid duplicates.",
        );
      }
    } catch {
      setMessage(
        "Receipt could not be confirmed. Retry the same inquiry; the submission ID will stay the same.",
      );
    } finally {
      setBusy(false);
      requestAnimationFrame(() => status.current?.focus());
    }
  }
  return (
    <form onSubmit={send} className="inquiry-form">
      <p className="notice">
        Test mode: identity fields use fictional values. Do not include real
        case details. Nothing is sent to Clio.
      </p>
      <fieldset disabled={busy || pending || saved}>
        <legend className="sr-only">Preliminary inquiry</legend>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="first_name">First name</label>
            <input id="first_name" value="Fictional" readOnly />
          </div>
          <div className="field">
            <label htmlFor="last_name">Last name</label>
            <input id="last_name" value="Example" readOnly />
          </div>
          <div className="field wide">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value="fictional@example.invalid"
              readOnly
            />
          </div>
          <div className="field">
            <label htmlFor="city">City (required)</label>
            <input
              id="city"
              name="city"
              defaultValue="Toronto"
              required
              maxLength={80}
            />
          </div>
          <div className="field">
            <label htmlFor="matter_type">Matter type (required)</label>
            <select id="matter_type" name="matter_type" required>
              {services.map((s) => (
                <option value={s.slug} key={s.slug}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field wide">
            <label htmlFor="message">
              Brief fictional description (required)
            </label>
            <textarea
              id="message"
              name="message"
              required
              minLength={10}
              maxLength={500}
              defaultValue="Fictional example: I would like to discuss a traffic ticket."
              aria-describedby="message-help"
            />
            <p id="message-help" className="text-sm text-muted">
              Maximum 500 characters. No documents, identification numbers or
              confidential details.
            </p>
          </div>
          <div hidden aria-hidden="true">
            <label htmlFor="website">Leave empty</label>
            <input
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>
          <label className="wide flex gap-3 items-start">
            <input type="checkbox" name="consent" required className="mt-2" />
            <span>
              I am submitting fictional test data only. I understand that this
              does not create a client relationship. Read the{" "}
              <Link href="/privacy" className="underline">
                draft privacy notice
              </Link>
              .
            </span>
          </label>
        </div>
      </fieldset>
      {siteKey ? (
        <>
          <Script
            src="https://challenges.cloudflare.com/turnstile/v0/api.js"
            strategy="afterInteractive"
          />
          <div className="cf-turnstile mt-5" data-sitekey={siteKey} />
        </>
      ) : (
        <p className="text-sm text-muted mt-5">
          Local test protection: request limits and spam-field checks. Live
          verification requires deployment keys.
        </p>
      )}
      <button
        className="button button-primary mt-6"
        type="submit"
        disabled={busy || saved}
      >
        {busy
          ? "Saving…"
          : saved
            ? "Test inquiry saved"
            : pending
              ? "Retry same inquiry"
              : "Send test inquiry"}
      </button>
      <div
        ref={status}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className={message ? "form-status" : "sr-only"}
      >
        {message}
      </div>
    </form>
  );
}
