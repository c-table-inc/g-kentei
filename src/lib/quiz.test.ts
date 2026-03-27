import { describe, expect, it } from "vitest";

import { getQuizSet } from "@/lib/quiz-data";
import { deserializeAnswers, scoreAnswers, serializeAnswers } from "@/lib/quiz";

describe("quiz data", () => {
  const set = getQuizSet("g-kentei-basics-1");

  it("loads the initial 100-question set", () => {
    expect(set).toBeDefined();
    expect(set?.questionCount).toBe(100);
    expect(set?.questions).toHaveLength(100);
  });

  it("ensures every question has four choices and one valid answer", () => {
    expect(set).toBeDefined();

    for (const question of set?.questions ?? []) {
      expect(question.choices).toHaveLength(4);
      expect(question.correctChoiceIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctChoiceIndex).toBeLessThan(4);
    }
  });
});

describe("quiz scoring", () => {
  const set = getQuizSet("g-kentei-basics-1");

  it("scores a perfect run", () => {
    expect(set).toBeDefined();
    const correctAnswers = set!.questions.map((question) => question.correctChoiceIndex);
    const result = scoreAnswers(set!, correctAnswers);

    expect(result.answeredCount).toBe(100);
    expect(result.correctCount).toBe(100);
    expect(result.scorePercent).toBe(100);
  });

  it("serializes and deserializes answers safely", () => {
    const values = [0, 1, 2, 3, 0];
    const serialized = serializeAnswers(values);

    expect(serialized).toBe("0,1,2,3,0");
    expect(deserializeAnswers(serialized, 5)).toEqual(values);
    expect(deserializeAnswers("0,1,9,3", 10)).toEqual([0, 1, 3]);
  });
});
