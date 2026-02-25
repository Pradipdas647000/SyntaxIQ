
"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { Code2, Loader2, Play, Sparkles } from "lucide-react";
import { executeCode, generateTests } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { LANGUAGES, SAMPLES } from "@/lib/constants";
import type { Language, SubmissionResult } from "@/lib/types";

export default function SyntaxIQ() {
  const [code, setCode] = useState<string>(SAMPLES.python);
  const [language, setLanguage] = useState<Language>(LANGUAGES[0]);
  const [output, setOutput] = useState<SubmissionResult | null>(null);
  const [unitTests, setUnitTests] = useState<string>("");

  const [isExecuting, startCodeTransition] = useTransition();
  const [isGenerating, startGenAiTransition] = useTransition();

  const [progress, setProgress] = useState(0);

  const { toast } = useToast();

  const isLoading = isExecuting || isGenerating;

  const lineCounterRef = useRef<HTMLTextAreaElement>(null);
  const codeTextAreaRef = useRef<HTMLTextAreaElement>(null);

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
    }
  };

  const handleRunCode = () => {
    setOutput(null);
    setUnitTests("");
    startCodeTransition(async () => {
      const result = await executeCode(code, language);
      if (result.status.id === -1) {
        toast({
          title: "Execution Error",
          description: result.stderr || "An unknown error occurred.",
          variant: "destructive",
        });
      }
      setOutput(result);
    });
  };

  const handleGenerateTests = () => {
    setOutput(null);
    setUnitTests("");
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

  const lineNumbers = code.split("\n").map((_, i) => i + 1).join("\n");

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
              <textarea
                ref={lineCounterRef}
                value={lineNumbers}
                readOnly
                className="w-16 text-right p-3 pt-2 font-code text-base bg-card text-muted-foreground resize-none border-r focus:outline-none select-none"
                style={{ lineHeight: '1.5rem' }}
                onFocus={(e) => e.target.blur()}
              />
              <Textarea
                ref={codeTextAreaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onScroll={() => {
                    if (lineCounterRef.current && codeTextAreaRef.current) {
                        lineCounterRef.current.scrollTop = codeTextAreaRef.current.scrollTop;
                    }
                }}
                spellCheck="false"
                placeholder="Enter your code here..."
                className="!h-full flex-grow w-full font-code text-base resize-none bg-card border-0 rounded-none focus-visible:ring-0 p-3 pt-2"
                style={{ lineHeight: '1.5rem' }}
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
                {!output && !isLoading && (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <p>Run code to see the output here.</p>
                  </div>
                )}
                {output && (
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
