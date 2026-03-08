"use server";

import { generateUnitTests } from "@/ai/flows/generate-unit-tests";
import { fixCode } from "@/ai/flows/fix-code";
import type { Language, SubmissionResult, AIFixInput, AIFixOutput } from "@/lib/types";


const JUDGE0_API_URL = "https://judge0-ce.p.rapidapi.com";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function executeCode(
  sourceCode: string,
  language: Language
): Promise<SubmissionResult> {
  try {
    const submissionResponse = await fetch(
      `${JUDGE0_API_URL}/submissions?base64_encoded=true&fields=token`,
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
        cache: 'no-store',
      }
    );

    if (!submissionResponse.ok) {
      let errorMessage = `API error: ${submissionResponse.statusText}`;
      try {
        const errorData = await submissionResponse.json();
        if (errorData.error) {
           errorMessage = errorData.error;
        } else if (errorData.message) {
           errorMessage = errorData.message;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      } catch (e) {
        // Ignore if response is not JSON
      }
      throw new Error(errorMessage);
    }
    
    const { token } = await submissionResponse.json();
    if (!token) {
        throw new Error("Submission failed, no token received.");
    }

    let result: SubmissionResult;
    while (true) {
        await sleep(1000); // Wait 1 second before polling
        const resultResponse = await fetch(
            `${JUDGE0_API_URL}/submissions/${token}?base64_encoded=true&fields=*`,
            {
                headers: {
                    "X-RapidAPI-Key": process.env.JUDGE0_API_KEY!,
                    "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
                },
                cache: 'no-store',
            }
        );

        if (!resultResponse.ok) {
            let errorMessage = `API error: ${resultResponse.statusText}`;
            try {
              const errorData = await resultResponse.json();
              errorMessage = errorData.error || errorData.message || JSON.stringify(errorData);
            } catch (e) {
              // Ignore
            }
            throw new Error(errorMessage);
        }
        
        result = await resultResponse.json();
        // Status IDs 1 (In Queue) and 2 (Processing) mean we need to wait
        if (result.status.id > 2) {
            break;
        }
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
    const aiLanguageMap: Record<string, string> = {
      python: "Python",
      cpp: "C++",
      java: "Java",
      javascript: "JavaScript",
      typescript: "TypeScript",
      go: "Go",
      rust: "Rust",
      ruby: "Ruby",
      php: "PHP",
      csharp: "C#",
      swift: "Swift",
    };

    const mappedLanguage = aiLanguageMap[language.value];

    if (!mappedLanguage) {
      throw new Error(`Unsupported language for AI test generation: ${language.label}`);
    }

    const result = await generateUnitTests({
      sourceCode,
      programmingLanguage: mappedLanguage as any,
    });
    return result;
  } catch (error) {
    console.error("Error generating unit tests:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred.";
    return { error: `Failed to generate unit tests: ${errorMessage}` };
  }
}

export async function fixCodeWithAI(
  input: AIFixInput
): Promise<{ fix: AIFixOutput } | { error: string }> {
  try {
    const result = await fixCode(input);
    return { fix: result };
  } catch (error) {
    console.error("Error fixing code with AI:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown AI error occurred.";
    return { error: `Failed to get AI fix: ${errorMessage}` };
  }
}
