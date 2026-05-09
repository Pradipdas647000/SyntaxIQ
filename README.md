# SyntaxIQ

SyntaxIQ is a modern, AI-powered web-based code editor and execution environment designed for developers and learners. It provides a seamless experience for writing, running, and analyzing code across multiple programming languages.

## Features

- **Multi-Language Code Editor**: Powered by the Monaco Editor, providing syntax highlighting, line numbers, and an intuitive coding interface.
- **Code Execution**: Integrated with the Judge0 API to execute code in real-time and display stdout, stderr, and compilation errors.
- **AI-Powered Unit Test Generation**: Automatically generate basic unit tests for your code snippets using Google's Gemini AI via Genkit.
- **AI-Powered Code Fixer**: Encountered an error? SyntaxIQ can analyze your code and the error message to suggest a corrected version and explain the mistake.
- **Support for 11+ Languages**: Includes Python, C++, Java, JavaScript, TypeScript, Go, Rust, Ruby, PHP, C#, and Swift.
- **Modern UI**: A sleek, dark-themed interface built with ShadCN UI and Tailwind CSS.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Frontend**: [React](https://reactjs.org/), [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Code Editor**: [@monaco-editor/react](https://www.npmjs.com/package/@monaco-editor/react)
- **AI Integration**: [Genkit](https://firebase.google.com/docs/genkit) with Google Gemini
- **Execution Engine**: [Judge0 API](https://judge0.com/)

## Deployment on Vercel

1. **Push your code to a GitHub repository.**
2. **Import the project to Vercel**: Go to [vercel.com/new](https://vercel.com/new).
3. **Configure Environment Variables**:
   In the Vercel project settings, add the following variables:
   - `JUDGE0_API_KEY`: Your RapidAPI key for Judge0.
   - `GOOGLE_GENAI_API_KEY`: Your Google Gemini API Key.
4. **Deploy**: Vercel will automatically build and deploy your Next.js application.

## Local Setup

### Prerequisites

- Node.js installed
- A RapidAPI account and subscription to the [Judge0 CE API](https://rapidapi.com/judge0-official/api/judge0-ce)
- A Gemini API Key from [Google AI Studio](https://aistudio.google.com/)

### Environment Variables

Create a `.env` file in the root directory:

```env
JUDGE0_API_KEY=your_rapidapi_key_here
GOOGLE_GENAI_API_KEY=your_gemini_api_key_here
```

### Running the App

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:9002](http://localhost:9002) in your browser.

## License

This project is licensed under the MIT License.

---
*Built with ❤️ using Firebase Studio*