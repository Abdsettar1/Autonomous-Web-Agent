import type { ToolDefinition } from "./types.js";
import { webSearchTool } from "./web-search.js";
import { browseWebTool } from "./browse-web.js";
import { codeWriterTool } from "./code-writer.js";
import { websiteBuilderTool } from "./website-builder.js";
import { textSummarizerTool } from "./text-summarizer.js";
import { saveFileTool, listFilesTool } from "./file-manager.js";
import { calculatorTool } from "./calculator.js";
import { dataAnalyzerTool } from "./data-analyzer.js";
import { translatorTool } from "./translator.js";

export class ToolRegistry {
  private tools: Map<string, ToolDefinition> = new Map();

  register(tool: ToolDefinition): void {
    this.tools.set(tool.name, tool);
  }

  get(name: string): ToolDefinition | undefined {
    return this.tools.get(name);
  }

  getAll(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  toOpenAIFormat(): Array<{
    type: "function";
    function: {
      name: string;
      description: string;
      parameters: {
        type: string;
        properties: Record<string, unknown>;
        required: string[];
      };
    };
  }> {
    return this.getAll().map((tool) => {
      const required = Object.entries(tool.parameters)
        .filter(([, def]) => def.required)
        .map(([name]) => name);

      const properties: Record<string, unknown> = {};
      for (const [paramName, paramDef] of Object.entries(tool.parameters)) {
        properties[paramName] = {
          type: paramDef.type,
          description: paramDef.description,
          ...(paramDef.items ? { items: paramDef.items } : {}),
        };
      }

      return {
        type: "function" as const,
        function: {
          name: tool.name,
          description: tool.description,
          parameters: {
            type: "object",
            properties,
            required,
          },
        },
      };
    });
  }

  names(): string[] {
    return Array.from(this.tools.keys());
  }
}

export function createDefaultRegistry(): ToolRegistry {
  const registry = new ToolRegistry();

  registry.register(webSearchTool);
  registry.register(browseWebTool);
  registry.register(codeWriterTool);
  registry.register(websiteBuilderTool);
  registry.register(textSummarizerTool);
  registry.register(saveFileTool);
  registry.register(listFilesTool);
  registry.register(calculatorTool);
  registry.register(dataAnalyzerTool);
  registry.register(translatorTool);

  return registry;
}
