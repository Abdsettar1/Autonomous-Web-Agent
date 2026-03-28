import type { ToolDefinition, ToolResult } from "./types.js";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

async function debugCode(
  code: string,
  language: string,
  errorMessage: string | undefined,
  task: string
): Promise<ToolResult> {
  try {
    const systemPrompt = `You are an expert software engineer and debugger specializing in ${language}.
Your tasks:
1. Identify ALL bugs, logic errors, security vulnerabilities, and code smells
2. Explain each issue clearly
3. Provide the COMPLETE fixed code
4. List improvements and best practices applied

Return a JSON object:
{
  "issues": [{"type": "bug|security|performance|style", "line": number_or_null, "description": "...", "severity": "critical|high|medium|low"}],
  "fixedCode": "complete corrected code here",
  "changes": ["list of changes made"],
  "explanation": "brief explanation of main fixes",
  "qualityScore": 0-100
}`;

    const userContent = `Language: ${language}
Task the code should perform: ${task}
${errorMessage ? `Error message:\n${errorMessage}\n` : ""}
Code to debug:
\`\`\`${language}
${code.substring(0, 8000)}
\`\`\``;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.1,
      max_completion_tokens: 4096,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    let parsed: {
      issues?: Array<{ type: string; line?: number; description: string; severity: string }>;
      fixedCode?: string;
      changes?: string[];
      explanation?: string;
      qualityScore?: number;
    };

    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { explanation: content, fixedCode: code };
    }

    return {
      success: true,
      output: {
        language,
        originalCode: code.substring(0, 500) + (code.length > 500 ? "..." : ""),
        issues: parsed.issues ?? [],
        issueCount: (parsed.issues ?? []).length,
        criticalIssues: (parsed.issues ?? []).filter((i) => i.severity === "critical").length,
        fixedCode: parsed.fixedCode ?? code,
        changes: parsed.changes ?? [],
        explanation: parsed.explanation ?? "",
        qualityScore: parsed.qualityScore ?? null,
        tokensUsed: response.usage?.total_tokens ?? 0,
      },
    };
  } catch (err) {
    return {
      success: false,
      output: null,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export const codeDebuggerTool: ToolDefinition = {
  name: "debug_code",
  description:
    "Analyze code for bugs, errors, security vulnerabilities, and performance issues. Provides detailed explanation of problems and returns the complete fixed code. Use when code has errors or needs review.",
  parameters: {
    code: {
      type: "string",
      description: "The code to debug and fix",
      required: true,
    },
    language: {
      type: "string",
      description: "Programming language (e.g., TypeScript, Python, JavaScript, SQL, Rust)",
      required: true,
    },
    errorMessage: {
      type: "string",
      description: "The error message or stack trace (if any)",
      required: false,
    },
    task: {
      type: "string",
      description: "What the code is supposed to do (helps with logic debugging)",
      required: false,
    },
  },
  execute: async (params) => {
    return debugCode(
      String(params.code),
      String(params.language),
      params.errorMessage ? String(params.errorMessage) : undefined,
      String(params.task ?? "Not specified")
    );
  },
};
