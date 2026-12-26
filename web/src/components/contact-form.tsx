"use client";

import { useLanguage } from "@/components/language";
import Link from "next/link";
import { SpamCheck } from "./spam-check";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type SubmitEvent,
} from "react";

import {
  contactLimits,
  validateContact,
  type ContactMode,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact-validation";

const emptyValues: ContactValues = {
  name: "",
  email: "",
  service: "",
  subject: "",
  message: "",
  consent: false,
};

const fieldLabels = {
  name: "Name",
  email: "Email",
  service: "Service",
  subject: "Subject / topic",
  message: "Your inquiry",
  consent: "Privacy acknowledgement",
};

// Keep the static/no-JavaScript form disabled until React can intercept submission.
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

const feedback = {
  idle: "",
  sending: "Submitting your inquiry…",
  received:
    "Your inquiry was submitted for screening. This does not confirm representation. Do not wait for a reply if you have a deadline.",
  limited: "Too many attempts. Wait a minute before trying again.",
  verify: "Complete the spam check below and try again, or call or email us.",
  rejected:
    "Your message was not accepted. Check the fields or contact us by phone.",
  uncertain:
    "We could not confirm receipt. Please call to check before sending again.",
};

export function ContactForm({
  serviceOptions,
  mode,
  localEmail,
  siteKey,
}: {
  siteKey?: string;
  mode: Exclude<ContactMode, "off">;
  localEmail: boolean;
  serviceOptions: { value: string; label: string }[];
}) {
  const { t } = useLanguage();
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const testing = mode === "test";
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<keyof typeof feedback>("idle");
  const submissionId = useRef<string | null>(null);
  const busy = useRef(false);
  const [started, setStarted] = useState(false);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0);

  const locked =
    status === "sending" || status === "received" || status === "uncertain";

  const feedbackRef = useRef<HTMLDivElement>(null);
  const focusErrors = useRef(false);

  useEffect(() => {
    if (status !== "idle" || focusErrors.current) {
      focusErrors.current = false;
      feedbackRef.current?.focus();
    }
  }, [errors, status]);

  function validate(inquiry: ContactValues) {
    return validateContact(
      inquiry,
      serviceOptions.map((service) => service.value),
      mode,
    );
  }

  function change<K extends keyof ContactValues>(
    field: K,
    value: ContactValues[K],
  ) {
    const updated = { ...values, [field]: value };
    setValues(updated);

    // Correct the summary without moving focus away from the field being edited.
    if (errors[field]) {
      const error = validate(updated)[field];

      if (error !== errors[field]) {
        const remaining = { ...errors };

        if (error) {
          remaining[field] = error;
        } else {
          delete remaining[field];
        }

        setErrors(remaining);
      }
    }

    setStatus("idle");
    submissionId.current = null;
  }

  async function checkInquiry(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!ready || locked || busy.current) {
      return;
    }

    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      focusErrors.current = true;
      return;
    }

    if (siteKey && !token) {
      setStarted(true);
      setStatus("verify");
      return;
    }

    busy.current = true;
    setStatus("sending");

    try {
      const form = new FormData(event.currentTarget);
      submissionId.current ??= crypto.randomUUID();

      const body = new URLSearchParams({
        "form-name": "fairanchor-" + mode,
        "bot-field": String(form.get("bot-field") ?? ""),
        submission_id: submissionId.current,
        name: values.name.trim(),
        email: values.email.trim(),
        service: values.service,
        topic: values.subject.trim(),
        message: values.message.trim(),
        consent: values.consent ? "yes" : "no",
      });

      if (siteKey) {
        body.set("cf-turnstile-response", token);
      }

      const response = await fetch("/contact/submit/", {
        method: "POST",
        body,
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });

      if (response.status === 429) {
        setStatus("limited");
      } else if (siteKey && response.status === 403) {
        setStatus("verify");
      } else if ([400, 403, 413, 415, 422].includes(response.status)) {
        setStatus("rejected");
      } else if (response.ok && (await response.json()).received === true) {
        setStatus("received");
        setValues(emptyValues);
      } else {
        setStatus("uncertain");
      }
    } catch {
      setStatus("uncertain");
    } finally {
      if (siteKey) {
        setToken("");
        setAttempt((value) => value + 1);
      }

      busy.current = false;
    }
  }

  function fieldError(field: keyof ContactValues) {
    return errors[field] ? (
      <p className="field-error" id={`contact-${field}-error`}>
        {t(errors[field] ?? "")}
      </p>
    ) : null;
  }

  return (
    <section aria-labelledby="inquiry-heading">
      <h2 id="inquiry-heading">{t("Send an inquiry")}</h2>
      <p className="notice contact-notice" id="contact-notice">
        {t(
          localEmail
            ? "Local test: sends a real email to info@fairanchor.ca through Resend. Use fictional details and test@example.com. Netlify Forms is bypassed."
            : testing
              ? "Delivery test only. Use fictional details and an address like test@example.com. Your entries will be stored by Netlify Forms and emailed to the practice after screening."
              : "Netlify Forms stores your inquiry and Resend emails it to the practice after screening. For an urgent matter, call the practice.",
        )}
      </p>
      <p className="contact-intro">
        {t(
          "All fields are required. Leave out confidential details, names of other people involved, identification numbers and financial or medical information.",
        )}
      </p>
      {!ready && (
        <p className="notice">
          {t("JavaScript is needed to send this form.")}
          {t(" ")}
          {t("You can use the email contact information instead.")}
        </p>
      )}
      <form
        data-contact-mode={mode}
        method="post"
        noValidate
        onFocus={() => setStarted(true)}
        onSubmit={checkInquiry}
        aria-describedby="contact-notice"
      >
        <fieldset disabled={!ready || locked}>
          <legend className="sr-only">{t("Inquiry details")}</legend>
          <label hidden>
            {t("Leave blank")}
            <input name="bot-field" autoComplete="off" tabIndex={-1} />
          </label>
          <div
            ref={feedbackRef}
            tabIndex={-1}
            className={
              status !== "idle" || Object.keys(errors).length
                ? "form-feedback"
                : undefined
            }
            role="status"
            aria-live="polite"
          >
            {Object.keys(errors).length > 0 ? (
              <>
                <p>
                  <strong>{t("Please check the following fields:")}</strong>
                </p>
                <ul>
                  {Object.entries(errors).map(([field, error]) => (
                    <li key={field}>
                      <a
                        href={`#contact-${field}`}
                        tabIndex={0}
                        onClick={(event) => {
                          event.preventDefault();
                          document.getElementById(`contact-${field}`)?.focus();
                        }}
                      >
                        {t(fieldLabels[field as keyof ContactValues])}:{" "}
                        {t(error)}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : localEmail && status === "received" ? (
              t(
                "Resend accepted the test email. Check the practice inbox for delivery.",
              )
            ) : localEmail && status === "uncertain" ? (
              t(
                "Could not confirm the test email. Check Resend before retrying.",
              )
            ) : testing && status === "received" ? (
              t(
                "Fictional test submitted for screening. Check the practice inbox for the test email.",
              )
            ) : (
              t(feedback[status])
            )}
          </div>
          <div className="contact-fields">
            {(["name", "email"] as const).map((field) => (
              <div className="contact-field" key={field}>
                <label htmlFor={`contact-${field}`}>
                  {t(fieldLabels[field])}
                </label>
                <input
                  id={`contact-${field}`}
                  name={field}
                  autoCapitalize={field === "email" ? "none" : "words"}
                  type={field === "email" ? "email" : "text"}
                  autoComplete={testing ? "off" : field}
                  maxLength={contactLimits[field]}
                  required
                  value={values[field]}
                  onChange={(event) => change(field, event.target.value)}
                  aria-invalid={Boolean(errors[field])}
                  aria-describedby={
                    errors[field] ? `contact-${field}-error` : undefined
                  }
                />
                {fieldError(field)}
              </div>
            ))}
            <div className="contact-field contact-wide">
              <label htmlFor="contact-service">{t("Service")}</label>
              <select
                id="contact-service"
                name="service"
                required
                value={values.service}
                onChange={(event) => change("service", event.target.value)}
                aria-invalid={Boolean(errors.service)}
                aria-describedby={
                  errors.service ? "contact-service-error" : undefined
                }
              >
                <option value="">{t("Choose a service")}</option>
                {serviceOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {t(label)}
                  </option>
                ))}
              </select>
              {fieldError("service")}
            </div>
            <div className="contact-field contact-wide">
              <label htmlFor="contact-subject">{t("Subject / topic")}</label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                minLength={3}
                maxLength={contactLimits.subject}
                value={values.subject}
                onChange={(event) => change("subject", event.target.value)}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
              />
              {fieldError("subject")}
            </div>
            <div className="contact-field contact-wide">
              <label htmlFor="contact-message">{t("Your inquiry")}</label>
              <textarea
                id="contact-message"
                name="message"
                rows={6}
                required
                minLength={20}
                maxLength={contactLimits.message}
                value={values.message}
                onChange={(event) => change("message", event.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={`contact-message-help${errors.message ? " contact-message-error" : ""}`}
              />
              <p className="field-help" id="contact-message-help">
                {mode !== "live" && t("Use a fictional example only. ")}
                {t("Do not paste documents or evidence. 20–")}
                {contactLimits.message}
                {t(" ")}
                {t("characters. ")}
                {values.message.length}
                {t(" entered.")}
              </p>
              {fieldError("message")}
            </div>
          </div>
          <div className="contact-consent">
            <input
              id="contact-consent"
              name="consent"
              type="checkbox"
              required
              checked={values.consent}
              onChange={(event) => change("consent", event.target.checked)}
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={
                errors.consent ? "contact-consent-error" : undefined
              }
            />
            <label htmlFor="contact-consent">
              {t("I have read the ")}
              <Link href="/privacy/">{t("privacy notice")}</Link>
              {t(
                " and understand that an inquiry does not establish a client relationship or confirm that the practice can assist.",
              )}
            </label>
          </div>
          {fieldError("consent")}
          {siteKey &&
            started &&
            status !== "received" &&
            status !== "uncertain" && (
              <SpamCheck key={attempt} siteKey={siteKey} onToken={setToken} />
            )}
          <button
            className="button button-primary contact-submit"
            type="submit"
          >
            {t(
              status === "sending"
                ? "Sending…"
                : status === "received"
                  ? "Submitted"
                  : testing
                    ? "Send fictional test"
                    : "Send inquiry",
            )}
          </button>
          <p className="field-help">
            {t("Contacting us does not extend any deadline.")}
          </p>
        </fieldset>
      </form>
    </section>
  );
}
