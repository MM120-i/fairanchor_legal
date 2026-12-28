"use client";

import { usePageState } from "./page-state";
import { T } from "@/components/language";
import type { ReactNode } from "react";

type Question = readonly [question: string, answer: ReactNode];

export function QuestionList({
  questions,
}: {
  questions: readonly Question[];
}) {
  const { expanded, setExpanded } = usePageState();

  return (
    <div className="faq-list">
      {questions.map(([question, answer]) => (
        <details
          key={question}
          open={expanded[question] ?? false}
          onToggle={(event) => {
            const open = event.currentTarget.open;
            setExpanded((old) =>
              old[question] === open ? old : { ...old, [question]: open },
            );
          }}
        >
          <summary>
            <T>{question}</T>
          </summary>
          <p>
            <T>{answer}</T>
          </p>
        </details>
      ))}
    </div>
  );
}
