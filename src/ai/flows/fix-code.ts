'use server';
/**
 * @fileOverview A Genkit flow for analyzing and fixing code errors.
 *
 * - fixCode - A function that leverages AI to analyze and fix code based on an error message.
 * - AIFixInput - The input type for the fixCode function.
 * - AIFixOutput - The return type for the fixCode function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { AIFixInput, AIFixOutput } from '@/lib/types';

const AIFixInputSchema = z.object({
  sourceCode: z.string().describe('The source code with an error.'),
  errorMessage: z.string().describe('The error message from the execution.'),
  language: z.string().describe('The programming language of the source code.'),
});

const AIFixOutputSchema = z.object({
  fixed_code: z.string().describe('The corrected version of the source code.'),
  error_explanation: z.string().describe('A clear explanation of the error, under 150 words.'),
  improvement_suggestion: z.string().describe('A suggestion for improving the code, if any.'),
});

export async function fixCode(input: AIFixInput): Promise<AIFixOutput> {
  return fixCodeFlow(input);
}

const fixCodePrompt = ai.definePrompt({
  name: 'fixCodePrompt',
  input: {schema: AIFixInputSchema},
  output: {schema: AIFixOutputSchema},
  prompt: `You are a senior software engineer. Analyze the following code and error.

Return ONLY valid JSON with the specified schema.

Code:
\`\`\`{{{language}}}
{{{sourceCode}}}
\`\`\`

Error:
\`\`\`
{{{errorMessage}}}
\`\`\`

Rules:
- Fix the syntax or runtime issue in the provided code.
- Do not change the core program logic unnecessarily.
- The error explanation must be clear, concise, and under 150 words.
- The improvement suggestion should offer advice for better coding practices if applicable.
- Do not use any markdown formatting in the JSON fields.
- Do not output any text outside of the JSON object.
`,
  config: {
    temperature: 0.2,
  },
});

const fixCodeFlow = ai.defineFlow(
  {
    name: 'fixCodeFlow',
    inputSchema: AIFixInputSchema,
    outputSchema: AIFixOutputSchema,
  },
  async input => {
    const {output} = await fixCodePrompt(input);
    return output!;
  }
);
