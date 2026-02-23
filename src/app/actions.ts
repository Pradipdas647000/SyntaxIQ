
"use server";

import { generateUnitTests } from "@/ai/flows/generate-unit-tests";
import type { Language, SubmissionResult } from "@/lib/types";

const JUDGE0_API_URL = "https://judge0-ce.p.rapidapi.com";

async function getSubmissionResult(
  token: string
): Promise<SubmissionResult | null> {
  const response = await fetch(
    `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true&fields=*`,
    {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": process.env.JUDGE0_API_KEY!,
        "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
      },
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Failed to get submission result:", errorText);
    return null;
  }

  const result: SubmissionResult = await response.json();
  return result;
}

export async function executeCode(
  sourceCode: string,
  language: Language
): Promise<SubmissionResult> {
  try {
    const response = await fetch(
      `${JUDGE0_API_URL}/submissions?base64_encoded=true&fields=*`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-RapidAPI-Key": process.env.JUDGE0_API_KEY!,
          "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
        },
        body: JSON.stringify({
          language_id: language.id,
          source_code: Buffer.from(sourceCode).toString("base64"),
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.error || `API error: ${response.statusText}`
      );
    }

    const submission = await response.json();
    const { token } = submission;

    let result: SubmissionResult | null = null;
    let attempts = 0;
    const maxAttempts = 15;

    while (attempts < maxAttempts) {
      result = await getSubmissionResult(token);
      if (result && result.status.id > 2) {
        // Status > 2 means finished (Accepted, Wrong Answer, etc.)
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
      attempts++;
    }

    if (!result || result.status.id <= 2) {
      throw new Error("Code execution timed out.");
    }

    // Decode base64 outputs
    const decode = (str: string | null) =>
      str ? Buffer.from(str, "base64").toString("utf-8") : null;

    return {
      ...result,
      stdout: decode(result.stdout),
      stderr: decode(result.stderr),
      compile_output: decode(result.compile_output),
      message: decode(result.message),
    };
  } catch (error) {
    console.error("Error executing code:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return {
      status: { id: -1, description: "Execution Error" },
      stderr: errorMessage,
      stdout: null,
      time: null,
      memory: null,
      token: "",
      compile_output: null,
      message: null,
    };
  }
}

export async function generateTests(
  sourceCode: string,
  language: Language
): Promise<{ unitTestCode: string } | { error: string }> {
  try {
    const aiLanguageMap = {
      python: "Python",
      cpp: "C++",
      java: "Java",
    };

    const mappedLanguage =
      aiLanguageMap[language.value as keyof typeof aiLanguageMap];

    if (!mappedLanguage) {
      throw new Error(`Unsupported language for AI test generation: ${language.label}`);
    }

    const result = await generateUnitTests({
      sourceCode,
      programmingLanguage: mappedLanguage,
    });
    return result;
  } catch (error) {
    console.error("Error generating unit tests:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return { error: `Failed to generate unit tests: ${errorMessage}` };
  }
}
