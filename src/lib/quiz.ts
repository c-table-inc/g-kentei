import type { AnswerRecord, QuizSet } from "@/lib/schema";

export function serializeAnswers(answers: number[]) {
  return answers.join(",");
}

export function deserializeAnswers(serialized: string | null, expectedLength: number) {
  if (!serialized) {
    return [];
  }

  const parsed = serialized
    .split(",")
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isInteger(value) && value >= 0 && value <= 3);

  return parsed.slice(0, expectedLength);
}

export function scoreAnswers(set: QuizSet, answers: number[]) {
  const records: AnswerRecord[] = set.questions.map((question, index) => {
    const selectedChoiceIndex = answers[index] ?? -1;
    const isCorrect = selectedChoiceIndex === question.correctChoiceIndex;

    return {
      questionId: question.id,
      selectedChoiceIndex,
      isCorrect,
    };
  });

  const answeredCount = answers.length;
  const correctCount = records.filter((record) => record.isCorrect).length;
  const scorePercent = set.questions.length
    ? Math.round((correctCount / set.questions.length) * 100)
    : 0;

  return {
    answeredCount,
    correctCount,
    scorePercent,
    answers: records,
  };
}
