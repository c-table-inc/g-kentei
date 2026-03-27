import React from "react";

import type { QuizSet } from "@/lib/schema";
import { deserializeAnswers, scoreAnswers } from "@/lib/quiz";

type ResultSummaryProps = {
  set: QuizSet;
};

const choiceLabels = ["A", "B", "C", "D"];

export function ResultSummary({ set }: ResultSummaryProps) {
  const params = new URLSearchParams(window.location.search);
  const answers = deserializeAnswers(params.get("answers"), set.questions.length);
  const result = scoreAnswers(set, answers);

  if (!answers.length) {
    return (
      <section className="panel-strong p-6 md:p-8">
        <h1 className="text-3xl font-bold">結果データが見つかりません</h1>
        <p className="prose-copy mt-4">
          このページはクイズ完了後に表示されます。最初から解き直してください。
        </p>
        <a className="cta-primary mt-6" href={`${import.meta.env.BASE_URL}quiz/${set.id}`}>
          クイズを開始する
        </a>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <section className="panel-strong p-6 md:p-8">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">Result</p>
            <h1 className="mt-4 text-3xl font-bold md:text-4xl">最終スコア</h1>
          </div>
          <a className="cta-secondary" href={`${import.meta.env.BASE_URL}quiz/${set.id}`}>
            もう一度挑戦する
          </a>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="metric-card">
            <p className="text-sm font-bold text-[color:var(--ink-soft)]">正答数</p>
            <p className="mt-2 text-4xl font-bold">
              {result.correctCount}
              <span className="text-lg"> / {set.questions.length}</span>
            </p>
          </div>
          <div className="metric-card">
            <p className="text-sm font-bold text-[color:var(--ink-soft)]">正答率</p>
            <p className="mt-2 text-4xl font-bold">{result.scorePercent}%</p>
          </div>
          <div className="metric-card">
            <p className="text-sm font-bold text-[color:var(--ink-soft)]">回答数</p>
            <p className="mt-2 text-4xl font-bold">{result.answeredCount}</p>
          </div>
        </div>
      </section>

      <section className="panel p-5 md:p-6">
        <h2 className="text-2xl font-bold">設問ごとの結果</h2>
        <div className="mt-5 grid gap-4">
          {set.questions.map((question, index) => {
            const selectedChoiceIndex = answers[index] ?? -1;
            const isCorrect = selectedChoiceIndex === question.correctChoiceIndex;

            return (
              <article
                className="rounded-[1.4rem] border-[3px] p-4"
                key={question.id}
                style={{
                  borderColor: isCorrect ? "var(--correct)" : "rgba(32, 51, 57, 0.85)",
                  background: isCorrect ? "rgba(22, 101, 52, 0.06)" : "rgba(255, 252, 245, 0.95)",
                }}
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="md:max-w-[72%]">
                    <p className="text-sm font-bold text-[color:var(--ink-soft)]">Q{question.order}</p>
                    <h3 className="mt-1 text-lg font-bold leading-8">{question.prompt}</h3>
                    <p className="mt-3 text-sm leading-7 text-[color:var(--ink-soft)]">
                      {question.explanation}
                    </p>
                  </div>
                  <div className="grid gap-2 text-sm font-semibold md:min-w-56">
                    <div className="rounded-2xl border-2 px-3 py-2">
                      判定: {isCorrect ? "正解" : "不正解"}
                    </div>
                    <div className="rounded-2xl border-2 px-3 py-2">
                      あなたの回答:{" "}
                      {selectedChoiceIndex >= 0 ? choiceLabels[selectedChoiceIndex] : "未回答"}
                    </div>
                    <div className="rounded-2xl border-2 px-3 py-2">
                      正解: {choiceLabels[question.correctChoiceIndex]}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}
