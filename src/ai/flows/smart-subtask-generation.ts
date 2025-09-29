// src/ai/flows/smart-subtask-generation.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating sub-tasks for a given task using AI.
 *
 * It exports:
 * - `generateSubtasks`: An async function to generate subtasks for a given task.
 * - `SmartSubtaskGenerationInput`: The input type for the `generateSubtasks` function.
 * - `SmartSubtaskGenerationOutput`: The output type for the `generateSubtasks` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartSubtaskGenerationInputSchema = z.object({
  task: z
    .string()
    .describe('The complex task for which sub-tasks need to be generated.'),
});
export type SmartSubtaskGenerationInput = z.infer<
  typeof SmartSubtaskGenerationInputSchema
>;

const SmartSubtaskGenerationOutputSchema = z.object({
  subtasks: z
    .array(z.string())
    .describe('An array of sub-tasks generated for the given task.'),
});
export type SmartSubtaskGenerationOutput = z.infer<
  typeof SmartSubtaskGenerationOutputSchema
>;

export async function generateSubtasks(
  input: SmartSubtaskGenerationInput
): Promise<SmartSubtaskGenerationOutput> {
  return smartSubtaskGenerationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartSubtaskGenerationPrompt',
  input: {schema: SmartSubtaskGenerationInputSchema},
  output: {schema: SmartSubtaskGenerationOutputSchema},
  prompt: `You are an AI-powered task management assistant. Your primary goal is to break down complex tasks into smaller, manageable sub-tasks.  Please generate a list of sub-tasks for the following task:

Task: {{{task}}}

Sub-tasks:`,
});

const smartSubtaskGenerationFlow = ai.defineFlow(
  {
    name: 'smartSubtaskGenerationFlow',
    inputSchema: SmartSubtaskGenerationInputSchema,
    outputSchema: SmartSubtaskGenerationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
