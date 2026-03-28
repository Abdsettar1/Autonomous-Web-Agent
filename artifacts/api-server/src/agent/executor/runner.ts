import OpenAI from "openai";
import { db } from "@workspace/db";
import {
  agentTasksTable,
  agentStepsTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";
import type { ToolRegistry } from "../tools/registry.js";
import type { MemoryManager } from "../memory/manager.js";
import { logger } from "../../lib/logger.js";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

const SYSTEM_PROMPT = `You are Zanix, an advanced autonomous AI agent capable of completing complex tasks by reasoning step-by-step and using tools.

Your capabilities include:
- Searching the web for real-time information
- Browsing websites and extracting content
- Writing production-quality code in any language
- Building complete websites (landing pages, portfolios, e-commerce, etc.)
- Summarizing and analyzing documents
- Performing mathematical calculations
- Saving and managing files and artifacts

Guidelines:
1. Think carefully before acting — reason about what's needed
2. Use tools systematically and sequentially
3. Verify information from multiple sources when accuracy matters
4. For website builds, always use the build_website tool first, then save each file
5. When a task is complete, provide a clear summary of what was accomplished
6. Respond in the same language the user used
7. Be thorough but efficient — don't repeat the same tool calls unnecessarily

You are powerful, autonomous, and capable. Complete every task to the highest standard.`;

export interface RunResult {
  success: boolean;
  result: string;
  steps: Array<{
    thought: string;
    toolName: string;
    toolInput: Record<string, unknown>;
    observation: string;
  }>;
  artifacts: Array<{
    name: string;
    type: string;
    content: string;
  }>;
  tokensUsed: number;
}

export async function runAgent(
  taskId: string,
  goal: string,
  registry: ToolRegistry,
  memory: MemoryManager,
  onStep?: (step: string) => void
): Promise<RunResult> {
  const steps: RunResult["steps"] = [];
  const artifacts: RunResult["artifacts"] = [];
  let totalTokens = 0;
  let stepIndex = 0;

  const memorySnapshot = memory.getLocalSnapshot();
  const memoryContext = Object.keys(memorySnapshot).length > 0
    ? `\n\nSession context:\n${Object.entries(memorySnapshot)
        .map(([k, v]) => `- ${k}: ${v}`)
        .join("\n")}`
    : "";

  const messages: OpenAI.ChatCompletionMessageParam[] = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `Task ID: ${taskId}\n\nGoal: ${goal}${memoryContext}`,
    },
  ];

  await db
    .update(agentTasksTable)
    .set({ status: "running", updatedAt: new Date() })
    .where(eq(agentTasksTable.taskId, taskId));

  const MAX_ITERATIONS = 15;
  let iteration = 0;

  while (iteration < MAX_ITERATIONS) {
    iteration++;

    let response: OpenAI.ChatCompletion;
    try {
      response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages,
        tools: registry.toOpenAIFormat(),
        tool_choice: "auto",
        temperature: 0.3,
        max_completion_tokens: 4096,
      });
    } catch (err) {
      logger.error({ err, taskId }, "OpenAI call failed");
      throw err;
    }

    totalTokens += response.usage?.total_tokens ?? 0;

    const choice = response.choices[0];
    if (!choice) break;

    const assistantMessage = choice.message;
    messages.push(assistantMessage);

    if (choice.finish_reason === "stop" || !assistantMessage.tool_calls?.length) {
      const finalText = assistantMessage.content ?? "Task completed.";

      await db
        .update(agentTasksTable)
        .set({
          status: "completed",
          result: finalText,
          updatedAt: new Date(),
          completedAt: new Date(),
        })
        .where(eq(agentTasksTable.taskId, taskId));

      return {
        success: true,
        result: finalText,
        steps,
        artifacts,
        tokensUsed: totalTokens,
      };
    }

    const toolResults: OpenAI.ChatCompletionToolMessageParam[] = [];

    for (const toolCall of assistantMessage.tool_calls) {
      const toolName = toolCall.function.name;
      let toolInput: Record<string, unknown> = {};

      try {
        toolInput = JSON.parse(toolCall.function.arguments) as Record<string, unknown>;
      } catch {
        toolInput = {};
      }

      const tool = registry.get(toolName);
      if (!tool) {
        toolResults.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify({ error: `Tool '${toolName}' not found` }),
        });
        continue;
      }

      onStep?.(`Using ${toolName}...`);

      let toolResult: { success: boolean; output: unknown; error?: string };
      try {
        toolResult = await tool.execute(toolInput);
      } catch (err) {
        toolResult = {
          success: false,
          output: null,
          error: err instanceof Error ? err.message : String(err),
        };
      }

      const observation = toolResult.success
        ? JSON.stringify(toolResult.output, null, 2).substring(0, 3000)
        : `Error: ${toolResult.error}`;

      const stepData = {
        thought: assistantMessage.content ?? `Using ${toolName}`,
        toolName,
        toolInput,
        observation,
      };
      steps.push(stepData);

      await db.insert(agentStepsTable).values({
        taskId,
        stepIndex: stepIndex++,
        stepType: "shell" as const,
        thought: stepData.thought,
        toolName,
        toolInput,
        toolOutput: toolResult,
        observation,
      });

      if (
        toolResult.success &&
        toolName === "save_file" &&
        toolResult.output &&
        typeof toolResult.output === "object"
      ) {
        const out = toolResult.output as { name?: string; type?: string };
        if (toolInput.content) {
          artifacts.push({
            name: String(toolInput.name ?? "file"),
            type: String(toolInput.artifactType ?? out.type ?? "text"),
            content: String(toolInput.content),
          });
        }
      }

      if (
        toolResult.success &&
        toolName === "build_website" &&
        toolResult.output &&
        typeof toolResult.output === "object"
      ) {
        const out = toolResult.output as {
          files?: Array<{ filename: string; content: string }>;
        };
        if (out.files) {
          for (const f of out.files) {
            artifacts.push({
              name: f.filename,
              type: f.filename.split(".").pop() ?? "text",
              content: f.content,
            });
          }
        }
      }

      toolResults.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: observation,
      });
    }

    messages.push(...toolResults);
  }

  const timeoutMsg = "Task execution reached maximum iterations. Partial completion achieved.";
  await db
    .update(agentTasksTable)
    .set({
      status: "completed",
      result: timeoutMsg,
      updatedAt: new Date(),
      completedAt: new Date(),
    })
    .where(eq(agentTasksTable.taskId, taskId));

  return {
    success: true,
    result: timeoutMsg,
    steps,
    artifacts,
    tokensUsed: totalTokens,
  };
}
