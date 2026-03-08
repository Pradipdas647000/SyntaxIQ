import type { Language } from "./types";

export const LANGUAGES: Language[] = [
  { id: 71, name: "Python (3.8.1)", label: "Python", value: "python" },
  { id: 54, name: "C++ (GCC 9.2.0)", label: "C++", value: "cpp" },
  { id: 62, name: "Java (OpenJDK 13.0.1)", label: "Java", value: "java" },
  { id: 63, name: "JavaScript (Node.js 12.14.0)", label: "JavaScript", value: "javascript" },
  { id: 74, name: "TypeScript (3.7.4)", label: "TypeScript", value: "typescript" },
  { id: 60, name: "Go (1.13.5)", label: "Go", value: "go" },
  { id: 73, name: "Rust (1.40.0)", label: "Rust", value: "rust" },
  { id: 72, name: "Ruby (2.7.0)", label: "Ruby", value: "ruby" },
  { id: 68, name: "PHP (7.4.1)", label: "PHP", value: "php" },
  { id: 51, name: "C# (Mono 6.6.0.161)", label: "C#", value: "csharp" },
  { id: 83, name: "Swift (5.2.3)", label: "Swift", value: "swift" },
];

export const SAMPLES: Record<string, string> = {
  python: 'def main():\n    """A simple Python function to greet."""\n    name = "World"\n    print(f"Hello, {name}!")\n\nif __name__ == "__main__":\n    main()\n',
  cpp: `#include <iostream>\n#include <string>\n\n// A simple C++ program to greet.\nvoid greet(const std::string& name) {\n    std::cout << "Hello, " << name << "!" << std::endl;\n}\n\nint main() {\n    greet("C++");\n    return 0;\n}`,
  java: `public class Main {\n    // A simple Java program to greet.\n    public static void greet(String name) {\n        System.out.println("Hello, " + name + "!");\n    }\n\n    public static void main(String[] args) {\n        greet("Java");\n    }\n}`,
  javascript: `function greet(name) {\n    console.log("Hello, " + name + "!");\n}\n\ngreet("JavaScript");`,
  typescript: `function greet(name: string): void {\n    console.log("Hello, " + name + "!");\n}\n\ngreet("TypeScript");`,
  go: `package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, Go!")\n}`,
  rust: `fn main() {\n    println!("Hello, Rust!");\n}`,
  ruby: `def greet(name)\n  puts "Hello, #{name}!"\nend\n\ngreet("Ruby")`,
  php: `<?php\nfunction greet($name) {\n    echo "Hello, " . $name . "!";\n}\n\ngreet("PHP");\n?>`,
  csharp: `using System;\n\npublic class Program {\n    public static void Main() {\n        Console.WriteLine("Hello, C#!");\n    }\n}`,
  swift: `import Foundation\n\nprint("Hello, Swift!")`,
};
