import type { ToolDefinition, ToolResult } from "./types.js";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

async function translateText(
  text: string,
  targetLanguage: string,
  sourceLanguage?: string
): Promise<ToolResult> {
  try {
    const source = sourceLanguage ? ` from ${sourceLanguage}` : "";
    const systemPrompt = `You are an expert translator. Translate the text${source} to ${targetLanguage} accurately, preserving tone, style, and nuance. Return only the translation without any explanation.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text.substring(0, 10000) },
      ],
      temperature: 0.1,
      max_completion_tokens: 4096,
    });

    return {
      success: true,
      output: {
        original: text.substring(0, 200) + (text.length > 200 ? "..." : ""),
        translation: response.choices[0]?.message?.content ?? "",
        targetLanguage,
        sourceLanguage: sourceLanguage ?? "auto-detected",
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

export const translatorTool: ToolDefinition = {
  name: "translate",
  description:
    "Translate text between any languages. Supports Arabic, English, French, Spanish, Chinese, German, and many more languages.",
  parameters: {
    text: {
      type: "string",
      description: "The text to translate",
      required: true,
    },
    targetLanguage: {
      type: "string",
      description: "Target language (e.g., 'Arabic', 'English', 'French', 'Spanish')",
      required: true,
    },
    sourceLanguage: {
      type: "string",
      description: "Source language (optional, auto-detected if not specified)",
      required: false,
    },
  },
  execute: async (params) => {
    return translateText(
      String(params.text),
      String(params.targetLanguage),
      params.sourceLanguage ? String(params.sourceLanguage) : undefined
    );
  },
};
