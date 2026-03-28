import type { ToolDefinition, ToolResult } from "./types.js";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
});

async function analyzeData(
  data: string,
  question: string,
  outputFormat: string
): Promise<ToolResult> {
  try {
    const systemPrompt = `You are an expert data analyst. Analyze the provided data and answer the question accurately.
Output format: ${outputFormat}.
For 'json': return structured JSON with findings, insights, and statistics.
For 'table': return a markdown table with organized data.
For 'narrative': write a clear analytical paragraph.
For 'bullets': use bullet points for key findings.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `Data to analyze:\n\`\`\`\n${data.substring(0, 10000)}\n\`\`\`\n\nQuestion: ${question}`,
        },
      ],
      temperature: 0.2,
      max_completion_tokens: 2048,
    });

    return {
      success: true,
      output: {
        analysis: response.choices[0]?.message?.content ?? "",
        question,
        outputFormat,
        dataLength: data.length,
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

export const dataAnalyzerTool: ToolDefinition = {
  name: "analyze_data",
  description:
    "Analyze any data (text, JSON, CSV, numbers, tables) and extract insights, patterns, or answer specific questions about it.",
  parameters: {
    data: {
      type: "string",
      description: "The data to analyze (text, JSON, CSV, numbers, etc.)",
      required: true,
    },
    question: {
      type: "string",
      description: "The specific question or analysis task to perform on the data",
      required: true,
    },
    outputFormat: {
      type: "string",
      description: "Output format: 'json', 'table', 'narrative', or 'bullets'",
      required: false,
    },
  },
  execute: async (params) => {
    return analyzeData(
      String(params.data),
      String(params.question),
      String(params.outputFormat ?? "bullets")
    );
  },
};
