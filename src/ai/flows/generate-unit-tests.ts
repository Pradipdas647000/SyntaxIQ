'use server';
/**
 * @fileOverview A Genkit flow for generating unit tests based on provided source code.
 *
 * - generateUnitTests - A function that leverages AI to generate unit tests for a given code snippet.
 * - GenerateUnitTestsInput - The input type for the generateUnitTests function.
 * - GenerateUnitTestsOutput - The return type for the generateUnitTests function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateUnitTestsInputSchema = z.object({
  sourceCode: z.string().describe('The source code for which to generate unit tests.'),
  programmingLanguage: z.enum(['Python', 'C++', 'Java', 'JavaScript', 'TypeScript', 'Go', 'Rust', 'Ruby', 'PHP', 'C#', 'Swift']).describe('The programming language of the source code.'),
});
export type GenerateUnitTestsInput = z.infer<typeof GenerateUnitTestsInputSchema>;

const GenerateUnitTestsOutputSchema = z.object({
  unitTestCode: z.string().describe('The generated unit test code.'),
});
export type GenerateUnitTestsOutput = z.infer<typeof GenerateUnitTestsOutputSchema>;

export async function generateUnitTests(input: GenerateUnitTestsInput): Promise<GenerateUnitTestsOutput> {
  return generateUnitTestsFlow(input);
}

const generateUnitTestsPrompt = ai.definePrompt({
  name: 'generateUnitTestsPrompt',
  input: {schema: GenerateUnitTestsInputSchema},
  output: {schema: GenerateUnitTestsOutputSchema},
  prompt: `You are a senior software engineer specializing in writing comprehensive unit tests.
Your task is to generate basic unit tests for the provided source code.
The tests should cover typical use cases, edge cases, and error conditions where applicable, ensuring the functionality of the code is thoroughly verified.
The tests should be written in the same programming language as the source code and follow common testing frameworks and conventions for that language.

Programming Language: {{{programmingLanguage}}}

Source Code:

\`\`\`{{{programmingLanguage}}}
{{{sourceCode}}}
\`\`\`

Please provide the generated unit test code as a JSON object with a single field, \`unitTestCode\`, which contains the unit tests as a string.

Example for Python:

\`\`\`json
{
  "unitTestCode": "import unittest\\n\\nclass TestMyFunction(unittest.TestCase):\\n    def test_basic_case(self):\\n        self.assertEqual(my_function(1, 2), 3)\\n\\nif __name__ == '__main__':\\n    unittest.main()"
}
\`\`\`
`,
});

const generateUnitTestsFlow = ai.defineFlow(
  {
    name: 'generateUnitTestsFlow',
    inputSchema: GenerateUnitTestsInputSchema,
    outputSchema: GenerateUnitTestsOutputSchema,
  },
  async input => {
    const {output} = await generateUnitTestsPrompt(input);
    return output!;
  }
);
