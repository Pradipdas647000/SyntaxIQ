import type { Language } from "./types";

export const LANGUAGES: Language[] = [
  { id: 71, name: "Python (3.8.1)", label: "Python", value: "python" },
  { id: 54, name: "C++ (GCC 9.2.0)", label: "C++", value: "cpp" },
  { id: 62, name: "Java (OpenJDK 13.0.1)", label: "Java", value: "java" },
];

export const SAMPLES: Record<string, string> = {
  python: 'def main():\n    """A simple Python function to greet."""\n    name = "World"\n    print(f"Hello, {name}!")\n\nif __name__ == "__main__":\n    main()\n',
  cpp: `#include <iostream>
#include <string>

// A simple C++ program to greet.
void greet(const std::string& name) {
    std::cout << "Hello, " << name << "!" << std::endl;
}

int main() {
    greet("C++");
    return 0;
}`,
  java: `public class Main {
    // A simple Java program to greet.
    public static void greet(String name) {
        System.out.println("Hello, " + name + "!");
    }

    public static void main(String[] args) {
        greet("Java");
    }
}`,
};
