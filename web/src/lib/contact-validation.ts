export const contactLimits = {
  name: 100,
  email: 254,
  subject: 120,
  message: 2000,
} as const;

export type ContactValues = {
  name: string;
  email: string;
  service: string;
  subject: string;
  message: string;
  consent: boolean;
};

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export type ContactMode = "off" | "test" | "live";

export const fictionalContact = {
  name: "Fictional Example",
  email: "test@example.com",
  subject: "Website delivery check",
  message: "This is a fictional inquiry for the FairAnchor delivery test.",
};

// Shared by the contact page and the Netlify edge function.
export function validateContact(
  values: ContactValues,
  services: readonly string[],
): ContactErrors {
  const errors: ContactErrors = {};

  for (const field of ["name", "email", "subject", "message"] as const) {
    const value = values[field].trim();

    if (!value) {
      errors[field] =
        `Enter your ${field === "subject" ? "subject or topic" : field}.`;
    } else if (values[field].length > contactLimits[field]) {
      errors[field] = `Use ${contactLimits[field]} characters or fewer.`;
    } else if (
      values[field].includes("\0") ||
      (field !== "message" && /[\r\n]/.test(values[field]))
    ) {
      errors[field] = "Remove line breaks or invalid characters.";
    }
  }

  if (
    !errors.email &&
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(values.email.trim())
  ) {
    errors.email = "Enter an email address such as name@example.com.";
  }

  if (!services.includes(values.service)) {
    errors.service = "Select a service.";
  }

  if (!errors.subject && values.subject.trim().length < 3)
    errors.subject = "Use at least 3 characters for the subject.";

  if (!errors.message && values.message.trim().length < 20)
    errors.message = "Please give a brief outline of at least 20 characters.";

  if (!values.consent) {
    errors.consent =
      "Confirm that you have read the privacy notice and contact information.";
  }

  return errors;
}
