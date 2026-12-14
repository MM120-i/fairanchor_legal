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
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
