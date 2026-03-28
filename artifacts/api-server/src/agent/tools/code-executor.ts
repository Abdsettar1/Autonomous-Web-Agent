import type { ToolDefinition, ToolResult } from "./types.js";
import { spawn } from "child_process";
import vm from "vm";

function executeJavaScript(code: string, timeoutMs: number): Promise<ToolResult> {
  return new Promise((resolve) => {
    const logs: string[] = [];
    const errors: string[] = [];

    const sandbox = {
      console: {
        log: (...args: unknown[]) => logs.push(args.map(String).join(" ")),
        error: (...args: unknown[]) => errors.push(args.map(String).join(" ")),
        warn: (...args: unknown[]) => logs.push("[WARN] " + args.map(String).join(" ")),
        info: (...args: unknown[]) => logs.push("[INFO] " + args.map(String).join(" ")),
      },
      Math,
      JSON,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      Array,
      Object,
      String,
      Number,
      Boolean,
      Date,
      RegExp,
      Map,
      Set,
      Promise,
      setTimeout: undefined,
      setInterval: undefined,
      fetch: undefined,
      require: undefined,
      process: undefined,
      __dirname: undefined,
      __filename: undefined,
      global: undefined,
    };

    try {
      const context = vm.createContext(sandbox);
      const result = vm.runInContext(code, context, {
        timeout: timeoutMs,
        displayErrors: true,
      });

      resolve({
        success: true,
        output: {
          language: "javascript",
          stdout: logs.join("\n"),
          stderr: errors.join("\n"),
          returnValue: result !== undefined ? String(result) : undefined,
          executionTime: `<${timeoutMs}ms`,
        },
      });
    } catch (err) {
      resolve({
        success: false,
        output: {
          language: "javascript",
          stdout: logs.join("\n"),
          stderr: errors.join("\n"),
          error: err instanceof Error ? err.message : String(err),
        },
        error: err instanceof Error ? err.message : String(err),
      });
    }
  });
}

function executePython(code: string, timeoutMs: number): Promise<ToolResult> {
  return new Promise((resolve) => {
    const startTime = Date.now();

    const sanitized = code
      .replace(/import\s+os\s*$/gm, "")
      .replace(/import\s+sys\s*$/gm, "")
      .replace(/import\s+subprocess/gm, "")
      .replace(/open\s*\(/g, "")
      .replace(/__import__/g, "");

    const child = spawn("python3", ["-c", sanitized], {
      timeout: timeoutMs,
      env: { PATH: process.env["PATH"] ?? "" },
    });

    let stdout = "";
    let stderr = "";

    child.stdout?.on("data", (data: Buffer) => {
      stdout += data.toString();
      if (stdout.length > 50000) {
        child.kill();
      }
    });

    child.stderr?.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    child.on("close", (code) => {
      const elapsed = Date.now() - startTime;
      if (code === 0) {
        resolve({
          success: true,
          output: {
            language: "python",
            stdout: stdout.substring(0, 10000),
            stderr: stderr.substring(0, 2000),
            exitCode: code,
            executionTime: `${elapsed}ms`,
          },
        });
      } else {
        resolve({
          success: false,
          output: {
            language: "python",
            stdout: stdout.substring(0, 5000),
            stderr: stderr.substring(0, 5000),
            exitCode: code,
            executionTime: `${elapsed}ms`,
          },
          error: stderr.substring(0, 500) || "Python execution failed",
        });
      }
    });

    child.on("error", (err) => {
      resolve({
        success: false,
        output: null,
        error: err.message.includes("ENOENT")
          ? "Python3 is not available in this environment"
          : err.message,
      });
    });
  });
}

export const codeExecutorTool: ToolDefinition = {
  name: "execute_code",
  description:
    "Execute code in a safe sandbox environment. Supports JavaScript (with math, array, string operations) and Python (for data processing, calculations, algorithms). Returns stdout output and any errors. Use this to run, test, and verify code logic.",
  parameters: {
    code: {
      type: "string",
      description: "The code to execute",
      required: true,
    },
    language: {
      type: "string",
      description: "Programming language: 'javascript' or 'python'",
      required: true,
    },
    timeout: {
      type: "number",
      description: "Execution timeout in milliseconds (default: 10000, max: 30000)",
      required: false,
    },
  },
  execute: async (params) => {
    const lang = String(params.language).toLowerCase();
    const code = String(params.code);
    const timeout = Math.min(Number(params.timeout ?? 10000), 30000);

    if (lang === "javascript" || lang === "js") {
      return executeJavaScript(code, timeout);
    } else if (lang === "python" || lang === "py") {
      return executePython(code, timeout);
    } else {
      return {
        success: false,
        output: null,
        error: `Unsupported language: ${lang}. Use 'javascript' or 'python'.`,
      };
    }
  },
};
