"use client";

import Link from "next/link";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

import { serviceOptions as services } from "@/lib/service-options";

import {
  contactLimits,
  validateContact,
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

const serviceOptions = [
  ...services.map(({ slug, title }) => ({ value: slug, label: title })),
  { value: "notary", label: "Notary services & affidavits" },
  { value: "general", label: "General inquiry / Not sure" },
];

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

export function ContactForm() {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [checked, setChecked] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (checked || Object.keys(errors).length) {
      feedbackRef.current?.focus();
    }
  }, [errors, checked]);

  function change<K extends keyof ContactValues>(
    field: K,
    value: ContactValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setChecked(false);
  }

  function checkInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateContact(
      values,
      serviceOptions.map((service) => service.value),
    );

    setErrors(nextErrors);
    setChecked(Object.keys(nextErrors).length === 0);
    // Deliberately no network request, logs, URL parameters or browser storage.
  }

  function fieldError(field: keyof ContactValues) {
    return errors[field] ? (
      <p className="field-error" id={`contact-${field}-error`}>
        {errors[field]}
      </p>
    ) : null;
  }

  return (
    <section aria-labelledby="inquiry-heading">
      <h2 id="inquiry-heading">Inquiry form preview</h2>
      <p className="notice contact-preview" id="contact-preview">
        <strong>Development preview — nothing is sent.</strong> Use fictional
        details to try the form. Delivery will be connected to a managed form
        service before launch.
      </p>
      <p className="contact-intro">
        All fields are required. Please keep your message brief and do not
        include confidential documents, identification numbers or detailed
        evidence.
      </p>
      {!ready && (
        <p className="notice">
          JavaScript is needed to test this preview form. You can use the email
          contact information instead.
        </p>
      )}
      <form
        method="post"
        noValidate
        onSubmit={checkInquiry}
        aria-describedby="contact-preview"
      >
        <fieldset disabled={!ready}>
          <legend className="sr-only">Inquiry details</legend>
          <div
            ref={feedbackRef}
            tabIndex={-1}
            className={
              checked || Object.keys(errors).length
                ? "form-feedback"
                : undefined
            }
            role="status"
            aria-live="polite"
          >
            {Object.keys(errors).length > 0 ? (
              <>
                <p>
                  <strong>Please check the following fields:</strong>
                </p>
                <ul>
                  {Object.entries(errors).map(([field, error]) => (
                    <li key={field}>
                      <a href={`#contact-${field}`}>
                        {fieldLabels[field as keyof ContactValues]}: {error}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : checked ? (
              <p>
                <strong>Validation passed. Nothing has been sent.</strong> The
                delivery service is not connected yet.
              </p>
            ) : null}
          </div>
          <div className="contact-fields">
            {(["name", "email"] as const).map((field) => (
              <div className="contact-field" key={field}>
                <label htmlFor={`contact-${field}`}>{fieldLabels[field]}</label>
                <input
                  id={`contact-${field}`}
                  name={field}
                  type={field === "email" ? "email" : "text"}
                  autoComplete={field}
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
              <label htmlFor="contact-service">Service</label>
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
                <option value="">Choose a service</option>
                {serviceOptions.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {fieldError("service")}
            </div>
            <div className="contact-field contact-wide">
              <label htmlFor="contact-subject">Subject / topic</label>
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
              <label htmlFor="contact-message">Your inquiry</label>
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
                20–{contactLimits.message} characters. {values.message.length}{" "}
                entered.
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
              I have read the <Link href="/privacy/">privacy notice</Link> and
              understand that an inquiry does not establish a client
              relationship or confirm that the practice can assist.
            </label>
          </div>
          {fieldError("consent")}
          <button
            className="button button-primary contact-submit"
            type="submit"
          >
            Check inquiry (preview)
          </button>
          <p className="field-help">
            This preview checks your entries in this browser only. Do not use it
            for real matters or deadlines.
          </p>
        </fieldset>
      </form>
    </section>
  );
}
