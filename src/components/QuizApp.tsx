import React, { useState } from "react";

import type { QuizSet } from "@/lib/schema";
import { serializeAnswers } from "@/lib/quiz";

type QuizAppProps = {
  set: QuizSet;
};

const choiceLabels = ["A", "B", "C", "D"];

export function QuizApp({ set }: QuizAppProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoiceIndex, setSelectedChoiceIndex] = useState<number | null>(null);
  const [submittedChoiceIndex, setSubmittedChoiceIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);

  const currentQuestion = set.questions[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / set.questions.length) * 100);
  const isSubmitted = submittedChoiceIndex !== null;

  function handleSubmit() {
    if (selectedChoiceIndex === null) {
      return;
    }

    setSubmittedChoiceIndex(selectedChoiceIndex);
  }

  function handleAdvance() {
    if (submittedChoiceIndex === null) {
      return;
    }

    const nextAnswers = [...answers, submittedChoiceIndex];

    if (currentIndex === set.questions.length - 1) {
      const params = new URLSearchParams({
        answers: serializeAnswers(nextAnswers),
      });

      window.location.assign(
        `${import.meta.env.BASE_URL}result/${set.id}?${params.toString()}`,
      );
      return;
    }

    setAnswers(nextAnswers);
    setCurrentIndex((value) => value + 1);
    setSelectedChoiceIndex(null);
    setSubmittedChoiceIndex(null);
  }

  return (
    <section className="panel-strong p-5 md:p-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Question {currentQuestion.order}</p>
          <h1 className="mt-4 text-3xl font-bold md:text-4xl">{set.title}</h1>
        </div>
        <div className="panel px-4 py-3 md:min-w-56">
          <p className="text-sm font-bold text-[color:var(--ink-soft)]">進捗</p>
          <p className="mt-1 text-2xl font-bold">
            {currentIndex + 1} / {set.questions.length}
          </p>
        </div>
      </div>

      <div className="mb-6 h-4 overflow-hidden rounded-full border-[3px] border-[color:var(--line)] bg-white/70">
        <div
          className="h-full rounded-full"
          style={{
            width: `${progressPercent}%`,
            background: "linear-gradient(90deg, var(--brand), #34d399)",
          }}
        />
      </div>

      <article className="panel bg-white/90 p-5 md:p-6">
        <header className="mb-6">
          <div className="mb-3 flex flex-wrap gap-2 text-sm font-semibold">
            {currentQuestion.category ? (
              <span className="rounded-full border-2 px-3 py-1" style={{ borderColor: "var(--brand-deep)" }}>
                {currentQuestion.category}
              </span>
            ) : null}
            {currentQuestion.difficulty ? (
              <span className="rounded-full border-2 px-3 py-1" style={{ borderColor: "var(--accent)" }}>
                難易度 {currentQuestion.difficulty}
              </span>
            ) : null}
          </div>
          <h2 className="text-xl font-bold leading-8 md:text-2xl md:leading-10">
            {currentQuestion.prompt}
          </h2>
        </header>

        <fieldset>
          <legend className="sr-only">選択肢</legend>
          <div className="grid gap-3">
            {currentQuestion.choices.map((choice, choiceIndex) => {
              const isCorrect = submittedChoiceIndex !== null && choiceIndex === currentQuestion.correctChoiceIndex;
              const isWrong =
                submittedChoiceIndex !== null &&
                choiceIndex === submittedChoiceIndex &&
                submittedChoiceIndex !== currentQuestion.correctChoiceIndex;
              const isSelected = selectedChoiceIndex === choiceIndex;

              return (
                <button
                  aria-pressed={isSelected}
                  className="min-h-11 w-full rounded-[1.4rem] border-[3px] p-4 text-left"
                  disabled={isSubmitted}
                  key={`${currentQuestion.id}-${choiceIndex}`}
                  onClick={() => setSelectedChoiceIndex(choiceIndex)}
                  style={{
                    borderColor: isCorrect
                      ? "var(--correct)"
                      : isWrong
                        ? "var(--incorrect)"
                        : "rgba(32, 51, 57, 0.85)",
                    background: isCorrect
                      ? "rgba(22, 101, 52, 0.08)"
                      : isWrong
                        ? "rgba(185, 28, 28, 0.08)"
                        : isSelected
                          ? "rgba(20, 184, 166, 0.12)"
                          : "rgba(255, 252, 245, 0.95)",
                    cursor: isSubmitted ? "default" : "pointer",
                  }}
                  type="button"
                >
                  <span className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold"
                      style={{
                        borderColor: isSelected ? "var(--brand-deep)" : "rgba(32, 51, 57, 0.55)",
                        background: isSelected ? "rgba(20, 184, 166, 0.18)" : "transparent",
                        color: "var(--ink-soft)",
                      }}
                    >
                      {choiceLabels[choiceIndex]}
                    </span>
                    <span className="text-base leading-7">{choice}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-wrap gap-3">
          {!isSubmitted ? (
            <button
              className="cta-primary"
              disabled={selectedChoiceIndex === null}
              onClick={handleSubmit}
              style={{
                cursor: selectedChoiceIndex === null ? "not-allowed" : "pointer",
                opacity: selectedChoiceIndex === null ? 0.55 : 1,
              }}
              type="button"
            >
              回答する
            </button>
          ) : (
            <button className="cta-primary" onClick={handleAdvance} type="button">
              {currentIndex === set.questions.length - 1 ? "結果を見る" : "次の問題へ"}
            </button>
          )}
        </div>

        {!isSubmitted && selectedChoiceIndex === null ? (
          <p className="mt-3 text-sm font-semibold text-[color:var(--ink-soft)]">
            先に選択肢を1つ選んでください。
          </p>
        ) : null}

        <div aria-live="polite" className="mt-6">
          {submittedChoiceIndex !== null ? (
            <section
              className="rounded-[1.5rem] border-[3px] p-5"
              style={{
                borderColor:
                  submittedChoiceIndex === currentQuestion.correctChoiceIndex
                    ? "var(--correct)"
                    : "var(--incorrect)",
                background:
                  submittedChoiceIndex === currentQuestion.correctChoiceIndex
                    ? "rgba(22, 101, 52, 0.08)"
                    : "rgba(185, 28, 28, 0.08)",
              }}
            >
              <p className="text-lg font-extrabold">
                {submittedChoiceIndex === currentQuestion.correctChoiceIndex
                  ? "正解です"
                  : `不正解です。正解は ${choiceLabels[currentQuestion.correctChoiceIndex]} です。`}
              </p>
              <p className="mt-3 text-base leading-7">{currentQuestion.explanation}</p>
            </section>
          ) : null}
        </div>
      </article>
    </section>
  );
}
