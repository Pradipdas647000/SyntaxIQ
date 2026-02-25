
"use client";

import { useState, useTransition, useEffect } from "react";
import { Code2, Loader2, Play, Sparkles } from "lucide-react";
import { executeCode, generateTests, fixCodeWithAI } from "@/app/actions";
import { Button } from "@/components/ui/button";
import Editor from "@monaco-editor/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { LANGUAGES, SAMPLES } from "@/lib/constants";
import type { Language, SubmissionResult, AIFixOutput } from "@/lib/types";

export default function SyntaxIQ() {
  const [code, setCode] = useState<string>(SAMPLES.python);
  const [language, setLanguage] = useState<Language>(LANGUAGES[0]);
  const [output, setOutput] = useState<SubmissionResult | null>(null);
  const [unitTests, setUnitTests] = useState<string>("");
  const [aiFix, setAiFix] = useState<AIFixOutput | null>(null);


  const [isExecuting, startCodeTransition] = useTransition();
  const [isGenerating, startGenAiTransition] = useTransition();
  const [isFixing, startFixTransition] = useTransition();

  const [progress, setProgress] = useState(0);

  const { toast } = useToast();

  const isLoading = isExecuting || isGenerating || isFixing;

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading) {
      setProgress(0);
      let step = 0;
      timer = setInterval(() => {
        step++;
        setProgress((prev) => {
          if (prev >= 95) {
            clearInterval(timer);
            return 95;
          }
          // Simulate slower progress towards the end
          const increment = Math.random() * (15 - step);
          return Math.min(prev + Math.max(2, increment), 95);
        });
      }, 300);
    } else {
      setProgress(100);
      setTimeout(() => setProgress(0), 500);
    }
    return () => clearInterval(timer);
  }, [isLoading]);

  const handleLanguageChange = (value: string) => {
    const selectedLang = LANGUAGES.find((l) => l.value === value);
    if (selectedLang) {
      setLanguage(selectedLang);
      setCode(SAMPLES[selectedLang.value]);
      setOutput(null);
      setUnitTests("");
      setAiFix(null);
    }
  };

  const handleRunCode = () => {
    setOutput(null);
    setUnitTests("");
    setAiFix(null);
    startCodeTransition(async () => {
      const result = await executeCode(code, language);
      if (result.status.id === -1 || (result.status.id > 3 && !result.compile_output)) {
        toast({
          title: "Execution Error",
          description: result.stderr || result.message || "An unknown error occurred.",
          variant: "destructive",
        });
      }
      setOutput(result);
    });
  };

  const handleGenerateTests = () => {
    setOutput(null);
    setUnitTests("");
    setAiFix(null);
    startGenAiTransition(async () => {
      const result = await generateTests(code, language);
      if ("error" in result) {
        toast({
          title: "AI Test Generation Failed",
          description: result.error,
          variant: "destructive",
        });
      } else {
        setUnitTests(result.unitTestCode);
        toast({
          title: "AI Unit Tests Generated",
          description: "Check the 'Unit Tests' tab to see the results.",
        });
      }
    });
  };
  
  const handleFixWithAI = () => {
    const error = output?.stderr || output?.compile_output;
    if (!error) {
        toast({
            title: "No Error Found",
            description: "AI fix can only be used when there is an execution or compilation error.",
            variant: "destructive",
        });
        return;
    }

    setAiFix(null); // Clear previous fix
    startFixTransition(async () => {
        const result = await fixCodeWithAI({
            sourceCode: code,
            errorMessage: error,
            language: language.label,
        });

        if ("error" in result) {
            toast({
                title: "AI Fix Failed",
                description: result.error,
                variant: "destructive",
            });
        } else {
            setAiFix(result.fix);
            toast({
                title: "AI Analysis Complete",
                description: "The AI has suggested a fix for your code.",
            });
        }
    });
};

  const renderOutputBlock = (title: string, content: string | null) => {
    if (content === null || content.trim() === "") return null;
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="p-4 bg-black/20 rounded-md font-code text-sm overflow-x-auto">
            <code>{content}</code>
          </pre>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center gap-4 p-4 border-b bg-card">
        <Code2 className="w-8 h-8 text-primary" />
        <h1 className="text-2xl font-bold tracking-tight font-headline">
          SyntaxIQ
        </h1>
      </header>
      {isLoading && <Progress value={progress} className="w-full h-1" />}
      <div className="flex-grow grid md:grid-cols-2 gap-4 p-4">
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-4">
              <Select
                value={language.value}
                onValueChange={handleLanguageChange}
                disabled={isLoading}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.id} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleGenerateTests}
                disabled={isLoading}
                variant="secondary"
              >
                {isGenerating ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Sparkles />
                )}
                <span>Generate Tests</span>
              </Button>
              <Button onClick={handleRunCode} disabled={isLoading}>
                {isExecuting ? <Loader2 className="animate-spin" /> : <Play />}
                <span>Run</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col">
            <div className="flex-grow flex border rounded-md overflow-hidden" style={{minHeight: "60vh"}}>
              <Editor
                height="100%"
                language={language.value}
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-dark"
                options={{
                  fontFamily: '"Source Code Pro", monospace',
                  fontSize: 14,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  wordWrap: "on",
                  lineNumbers: "on",
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <Tabs defaultValue="output" className="flex-grow flex flex-col">
            <CardHeader>
              <CardTitle>Result</CardTitle>
              <TabsList className="grid w-full grid-cols-2 mt-2">
                <TabsTrigger value="output">Execution Output</TabsTrigger>
                <TabsTrigger value="unittests">Unit Tests</TabsTrigger>
              </TabsList>
            </CardHeader>
            <CardContent className="flex-grow overflow-auto">
              <TabsContent value="output">
                {!output && !isLoading && !isFixing && !aiFix && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <p>Run code to see the output here.</p>
                  </div>
                )}
                {output && !aiFix && !isFixing &&(
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Status</CardTitle>
                        <CardDescription
                          className={
                            output.status.id > 3 ? "text-destructive" : ""
                          }
                        >
                          {output.status.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex gap-4 text-sm">
                        <p>
                          Time:{" "}
                          <span className="font-mono">
                            {output.time ?? "N/A"}s
                          </span>
                        </p>
                        <p>
                          Memory:{" "}
                          <span className="font-mono">
                            {output.memory ?? "N/A"} KB
                          </span>
                        </p>
                      </CardContent>
                    </Card>
                    {renderOutputBlock("Standard Output", output.stdout)}
                    {renderOutputBlock("Standard Error", output.stderr)}
                    {renderOutputBlock(
                      "Compile Output",
                      output.compile_output
                    )}
                  </div>
                )}
                <div className="mt-4">
                  {output && (output.stderr || output.compile_output) && !aiFix && !isFixing && (
                      <div className="flex justify-center p-4 border-t">
                        <Button onClick={handleFixWithAI}>
                            <Sparkles className="mr-2 h-4 w-4" />
                            <span>Fix with AI</span>
                        </Button>
                    </div>
                  )}

                  {isFixing && (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4 gap-2">
                        <Loader2 className="animate-spin h-8 w-8" />
                        <p>AI is analyzing your code...</p>
                    </div>
                  )}
                  
                  {aiFix && (
                      <Card>
                          <CardHeader className="flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles />
                                AI Suggested Fix
                            </CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => setAiFix(null)}>Dismiss</Button>
                          </CardHeader>
                          <CardContent className="space-y-6">
                            <div>
                                <h3 className="font-semibold mb-2 text-lg">Error Explanation</h3>
                                <p className="text-sm text-muted-foreground">{aiFix.error_explanation}</p>
                            </div>
                            {aiFix.improvement_suggestion && (
                                <div>
                                    <h3 className="font-semibold mb-2 text-lg">Improvement Suggestion</h3>
                                    <p className="text-sm text-muted-foreground">{aiFix.improvement_suggestion}</p>
                                </div>
                            )}
                            <div>
                                <h3 className="font-semibold mb-2 text-lg">Suggested Fix</h3>
                                <div className="border rounded-md overflow-hidden font-code text-sm bg-background">
                                    <Editor
                                        height="250px"
                                        language={language.value}
                                        value={aiFix.fixed_code}
                                        theme="vs-dark"
                                        options={{
                                            readOnly: true,
                                            fontFamily: '"Source Code Pro", monospace',
                                            fontSize: 14,
                                            minimap: { enabled: false },
                                            wordWrap: "on",
                                            lineNumbers: "on",
                                        }}
                                    />
                                </div>
                            </div>
                          </CardContent>
                          <CardFooter className="flex justify-end">
                              <Button onClick={() => {
                                setCode(aiFix.fixed_code);
                                setAiFix(null);
                                setOutput(null);
                                toast({ title: "Fix Applied", description: "The suggested fix has been applied to the editor. You can run the code now." });
                            }}>
                                <Code2 className="mr-2 h-4 w-4" />
                                Apply Fix & Clear Output
                            </Button>
                          </CardFooter>
                      </Card>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="unittests">
                {!unitTests && !isLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <p>Generate unit tests to see them here.</p>
                  </div>
                )}
                {unitTests && renderOutputBlock("Generated Unit Tests", unitTests)}
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
