"use client";

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { usePathname } from "next/navigation";
import { englishPath } from "@/lib/locales";
import type { ContactErrors, ContactValues } from "@/lib/contact-validation";

export const emptyValues: ContactValues = {
  name: "",
  phone: "",
  preferred: "",
  court: "",
  nextDate: "",
  email: "",
  service: "",
  subject: "",
  message: "",
  consent: false,
};

export const feedback = {
  idle: "",
  sending: "Submitting your inquiry…",
  received:
    "Delivery to the practice mail server was confirmed. This does not establish representation.",
  limited: "Too many attempts. Wait a minute before trying again.",
  verify: "Complete the spam check below and try again, or call us.",
  rejected:
    "Your message was not accepted. Check the fields or contact us by phone.",
  uncertain:
    "We could not confirm receipt or email delivery. Please call before sending again.",
};

// Keep a draft and expanded answers in memory across language changes only.
// Changing the underlying page discards the state. Never persist inquiry data.
function useInteractionState() {
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<keyof typeof feedback>("idle");
  const submissionIdRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return {
    values,
    setValues,
    errors,
    setErrors,
    status,
    setStatus,
    submissionIdRef,
    busyRef,
    expanded,
    setExpanded,
  };
}

const State = createContext<ReturnType<typeof useInteractionState> | null>(
  null,
);

function PageState({ children }: { children: ReactNode }) {
  const state = useInteractionState();
  return <State.Provider value={state}>{children}</State.Provider>;
}

export function LocalizedPageState({ children }: { children: ReactNode }) {
  return <PageState key={englishPath(usePathname())}>{children}</PageState>;
}

export function usePageState() {
  const state = useContext(State);

  if (!state) {
    throw new Error("Page state missing");
  }

  return state;
}
