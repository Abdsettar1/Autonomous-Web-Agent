import type { ToolDefinition, ToolResult } from "./types.js";
import { db } from "@workspace/db";
import { agentMemoryTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

async function storeMemory(
  sessionId: string,
  key: string,
  value: string,
  memoryType: string
): Promise<ToolResult> {
  try {
    await db
      .insert(agentMemoryTable)
      .values({ sessionId, memoryType, key, value })
      .onConflictDoNothing();

    return {
      success: true,
      output: { stored: true, key, memoryType, sessionId },
    };
  } catch (err) {
    return { success: false, output: null, error: err instanceof Error ? err.message : String(err) };
  }
}

async function searchMemory(sessionId: string, query: string): Promise<ToolResult> {
  try {
    const allMemories = await db
      .select()
      .from(agentMemoryTable)
      .where(eq(agentMemoryTable.sessionId, sessionId))
      .limit(100);

    if (allMemories.length === 0) {
      return { success: true, output: { results: [], message: "No memories stored in this session" } };
    }

    const memoryText = allMemories
      .map((m) => `[${m.memoryType}] ${m.key}: ${m.value}`)
      .join("\n");

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a memory search assistant. Find the most relevant memories for the given query. Return the top relevant entries as a JSON array of objects with keys: key, value, memoryType, relevanceScore (0-1). Sort by relevance.",
        },
        {
          role: "user",
          content: `Query: ${query}\n\nAvailable memories:\n${memoryText}`,
        },
      ],
      temperature: 0.1,
      max_completion_tokens: 1024,
      response_format: { type: "json_object" },
    });

    const content = response.choices[0]?.message?.content ?? "{}";
    let parsed: { results?: Array<{ key: string; value: string; memoryType: string; relevanceScore: number }> };

    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { results: allMemories.slice(0, 5).map((m) => ({
        key: m.key, value: m.value, memoryType: m.memoryType, relevanceScore: 0.5,
      })) };
    }

    return {
      success: true,
      output: {
        query,
        results: parsed.results ?? [],
        totalMemories: allMemories.length,
      },
    };
  } catch (err) {
    return { success: false, output: null, error: err instanceof Error ? err.message : String(err) };
  }
}

export const memoryStoreTool: ToolDefinition = {
  name: "store_memory",
  description:
    "Store important information in persistent session memory for later retrieval. Use to remember facts, preferences, intermediate results, or any information that should persist across steps. Types: 'fact', 'preference', 'result', 'context'.",
  parameters: {
    sessionId: { type: "string", description: "The session ID", required: true },
    key: { type: "string", description: "Memory key (descriptive identifier)", required: true },
    value: { type: "string", description: "The information to store", required: true },
    memoryType: {
      type: "string",
      description: "Type: 'fact', 'preference', 'result', 'context', 'url', 'code'",
      required: false,
    },
  },
  execute: async (params) => {
    return storeMemory(
      String(params.sessionId),
      String(params.key),
      String(params.value),
      String(params.memoryType ?? "fact")
    );
  },
};

export const memorySearchTool: ToolDefinition = {
  name: "search_memory",
  description:
    "Search through stored session memories to find relevant information from earlier in the conversation or task. Use when you need to recall something previously stored.",
  parameters: {
    sessionId: { type: "string", description: "The session ID to search in", required: true },
    query: { type: "string", description: "What to search for in memory", required: true },
  },
  execute: async (params) => {
    return searchMemory(String(params.sessionId), String(params.query));
  },
};
