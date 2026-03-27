import { z } from "zod";

export const answerRecordSchema = z.object({
  questionId: z.string(),
  selectedChoiceIndex: z.number().int().min(-1).max(3),
  isCorrect: z.boolean(),
});

export const quizQuestionSchema = z.object({
  id: z.string(),
  setId: z.string(),
  order: z.number().int().positive(),
  prompt: z.string().min(1),
  choices: z.array(z.string().min(1)).length(4),
  correctChoiceIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
  difficulty: z.string().optional(),
  category: z.string().optional(),
});

export const quizSetSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  sourceUrl: z.url(),
  sourceTitle: z.string(),
  sourcePublishedAt: z.string(),
  questionCount: z.number().int().positive(),
  estimatedMinutes: z.number().int().positive(),
  questions: z.array(quizQuestionSchema),
});

export type AnswerRecord = z.infer<typeof answerRecordSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type QuizSet = z.infer<typeof quizSetSchema>;
