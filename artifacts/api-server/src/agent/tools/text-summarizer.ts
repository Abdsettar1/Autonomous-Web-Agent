import type { ToolDefinition, ToolResult } from "./types.js";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

async function summarizeText(text: string, format: string, language: string): Promise<ToolResult> {
  try {
    const systemPrompt = `You are an expert at extracting key information and summarizing content clearly and concisely.
Summarize in ${language}. Output format: ${format}.
For 'bullet_points': use clear bullet points with key facts.
For 'paragraph': write a coherent flowing summary.
For 'structured': use headers and sections.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Summarize this content:\n\n${text.substring(0, 12000)}` },
      ],
      temperature: 0.3,
      max_completion_tokens: 1024,
    });

    return {
      success: true,
      output: {
        summary: response.choices[0]?.message?.content ?? "",
        originalLength: text.length,
        format,
        language,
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

export const textSummarizerTool: ToolDefinition = {
  name: "summarize_text",
  description:
    "Summarize any text content — articles, web pages, documents, or long texts. Supports multiple output formats and languages.",
  parameters: {
    text: {
      type: "string",
      description: "The text content to summarize",
      required: true,
    },
    format: {
      type: "string",
      description: "Output format: 'bullet_points', 'paragraph', or 'structured'",
      required: false,
    },
    language: {
      type: "string",
      description: "Language for the summary output (e.g., 'Arabic', 'English', 'French')",
      required: false,
    },
  },
  execute: async (params) => {
    return summarizeText(
      String(params.text),
      String(params.format ?? "bullet_points"),
      String(params.language ?? "English")
    );
  },
};
