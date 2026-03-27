import basicsSetRaw from "@/data/g-kentei-basics-1.json";
import { quizSetSchema, type QuizSet } from "@/lib/schema";

const quizSets = [quizSetSchema.parse(basicsSetRaw)] satisfies QuizSet[];

for (const set of quizSets) {
  if (set.questionCount !== set.questions.length) {
    throw new Error(
      `Question count mismatch for ${set.id}: expected ${set.questionCount}, got ${set.questions.length}`,
    );
  }
}

export function getQuizSets() {
  return quizSets;
}

export function getQuizSet(setId: string) {
  return quizSets.find((set) => set.id === setId);
}
