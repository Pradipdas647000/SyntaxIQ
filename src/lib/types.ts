export interface SubmissionResult {
  stdout: string | null;
  time: string | null;
  memory: number | null;
  stderr: string | null;
  token: string;
  compile_output: string | null;
  message: string | null;
  status: {
    id: number;
    description: string;
  };
}

export type Language = {
  id: number;
  name: string;
  label: string;
  value: string;
};

export interface AIFixInput {
  sourceCode: string;
  errorMessage: string;
  language: string;
}

export interface AIFixOutput {
  fixed_code: string;
  error_explanation: string;
  improvement_suggestion: string;
}
