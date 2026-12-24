import { z } from 'zod';
import { period } from './contracts';

export const questionSchema = z.strictObject({
  question: z.string().trim().min(1).max(500),
  range: period,
  online: z.boolean(),
});
export type Question = z.infer<typeof questionSchema>;
export type Answer = {
  title: string;
  text: string;
  facts: [string, string][];
  mode: 'local' | 'openai';
  model?: string;
};
