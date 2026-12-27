export const contactLimits = {
  name: 100,
  email: 254,
  subject: 120,
  message: 500,
  phone: 25,
  court: 120,
  nextDate: 10,
} as const;

export type ContactValues = {
  name: string;
  email: string;
  phone: string;
  preferred: string;
  court: string;
  nextDate: string;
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

  for (const field of [
    "name",
    "email",
    "phone",
    "subject",
    "court",
    "nextDate",
    "message",
  ] as const) {
    const value = values[field].trim();

    if (!value && (field === "name" || field === "email")) {
      errors[field] = `Enter your ${field}.`;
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

  if (!["email", "phone"].includes(values.preferred))
    errors.preferred = "Select a preferred contact method.";

  const phone = values.phone.trim();
  if (values.preferred === "phone" && !phone)
    errors.phone = "Enter a phone number or choose email.";
  else if (
    phone &&
    (!/^\+?[0-9 ().-]+$/.test(phone) ||
      !/^\d{7,15}$/.test(phone.replace(/\D/g, "")))
  )
    errors.phone = "Enter a valid phone number.";

  const date = values.nextDate;
  if (
    date &&
    (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      !new Date(date).toISOString().startsWith(date))
  )
    errors.nextDate = "Enter a valid calendar date.";

  if (values.court.trim() && !errors.court && !hasDescription(values.court, 2))
    errors.court = "Enter a municipality or court name.";

  if (subject && !errors.subject && !hasDescription(subject, 2))
    errors.subject = "Enter the type of notice in words.";

  if (message && !errors.message && !hasDescription(message, 2))
    errors.message =
      "Briefly describe what you need help with in your own words.";

  if (!values.consent) {
    errors.consent =
      "Confirm that you have read the privacy notice and contact information.";
  }

  return errors;
}
