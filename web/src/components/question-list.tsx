import { T } from "@/components/language";
import type { ReactNode } from "react";

type Question = readonly [question: string, answer: ReactNode];

export function QuestionList({
  questions,
}: {
  questions: readonly Question[];
}) {
  return (
    <div className="faq-list">
      {questions.map(([question, answer]) => (
        <details key={question}>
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
