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

// Check a single reply address, including each DNS label separately.
function validEmail(email: string): boolean {
  const [local, domain, extra] = email.split("@");

  if (!local || local.length > 64 || !domain || extra !== undefined)
    return false;

  if (
    !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  ) {
    return false;
  }

  const labels = domain.split(".");

  return (
    labels.length >= 2 &&
    /^[a-z]{2,63}$/i.test(labels.at(-1)!) &&
    labels.every((label) =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label),
    )
  );
}

// Only flag clear filler patterns. Short names and single-word names are valid.
function isFiller(text: string): boolean {
  const compact = text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  return (
    /^(?:asdf|qwerty|zxcv|abcd)+$/.test(compact) ||
    /^([\p{L}\p{N}]{1,8})\1{3,}$/u.test(compact)
  );
}

function validName(name: string): boolean {
  return (
    /^[\p{L}\p{M}\p{Zs}.'’ʼ·\u200c\u200d\u2010\u2011-]+$/u.test(name) &&
    /[\p{Lu}\p{Ll}\p{Lt}\p{Lo}]/u.test(name) &&
    !/[.'’·\u2010\u2011-]{3,}/u.test(name) &&
    !/(?:^www\.|\.(?:com|org|net|ca|io)$)/i.test(name) &&
    !isFiller(name)
  );
}

function hasDescription(text: string, minLetters: number): boolean {
  const words = text.replace(/(?:https?:\/\/|www\.)\S+/gi, "");
  return (
    (words.match(/\p{L}/gu)?.length ?? 0) >= minLetters && !isFiller(words)
  );
}

// Shared by the contact page and the Netlify edge function.
export function validateContact(
  values: ContactValues,
  services: readonly string[],
  mode: ContactMode = "off",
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
      /[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/u.test(
        field === "message"
          ? values[field].replace(/[\r\n\t]/g, "")
          : values[field],
      )
    ) {
      errors[field] = "Remove line breaks or invalid characters.";
    }
  }

  if (!errors.name && !validName(values.name.trim()))
    errors.name = "Enter your name using letters and common name punctuation.";

  if (!errors.email && !validEmail(values.email.trim())) {
    errors.email = "Enter an email address such as name@example.com.";
  } else if (
    !errors.email &&
    mode === "test" &&
    !/@example\.com$/i.test(values.email.trim())
  ) {
    errors.email = "For this test, use an address ending in @example.com.";
  }

  if (!services.includes(values.service)) {
    errors.service = "Select a service.";
  }

  const subject = values.subject.trim();
  const message = values.message.trim().replace(/\s+/g, " ");

  if (!errors.subject && subject.length < 3)
    errors.subject = "Use at least 3 characters for the subject.";
  else if (!errors.subject && !hasDescription(subject, 2))
    errors.subject = "Describe the topic in words, such as a traffic ticket.";

  if (!errors.message && message.length < 20)
    errors.message = "Please give a brief outline of at least 20 characters.";
  else if (!errors.message && !hasDescription(message, 5))
    errors.message =
      "Briefly describe what you need help with in your own words.";

  if (!values.consent) {
    errors.consent =
      "Confirm that you have read the privacy notice and contact information.";
  }

  return errors;
}
