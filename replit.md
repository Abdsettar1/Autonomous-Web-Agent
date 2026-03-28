# Zanix AI Agent

## Overview

Zanix is the world's most powerful autonomous AI agent (comparable to Manus and beyond). Completes complex tasks by reasoning step-by-step using 20 professional tools. Built on a pnpm monorepo with TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2 for all agent tasks)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   └── api-server/src/
│       ├── agent/
│       │   ├── tools/              # 20 Professional Tools
│       │   │   ├── registry.ts             # Tool registry (20 tools)
│       │   │   ├── web-search.ts           # DuckDuckGo web search
│       │   │   ├── browse-web.ts           # URL content extraction
│       │   │   ├── code-writer.ts          # AI code generation
│       │   │   ├── code-executor.ts        # Run JS/Python code
│       │   │   ├── code-debugger.ts        # Debug & fix code
│       │   │   ├── website-builder.ts      # Complete website builder
│       │   │   ├── text-summarizer.ts      # Multi-format summarizer
│       │   │   ├── file-manager.ts         # Artifact persistence
│       │   │   ├── calculator.ts           # Safe math evaluation
│       │   │   ├── data-analyzer.ts        # AI data analysis
│       │   │   ├── translator.ts           # Multi-language translation
│       │   │   ├── http-client.ts          # Generic HTTP API caller
│       │   │   ├── realtime-data.ts        # Weather / exchange rates / crypto
│       │   │   ├── image-analyzer.ts       # AI vision (OCR + analysis)
│       │   │   ├── structured-data.ts      # CSV/JSON processing
│       │   │   ├── diagram-generator.ts    # Mermaid, Chart.js, SVG
│       │   │   ├── document-writer.ts      # Reports, articles, proposals
│       │   │   └── memory-search.ts        # Store & search session memory
│       │   ├── executor/
│       │   │   ├── runner.ts               # ReAct execution loop (20 iterations)
│       │   │   └── planner.ts              # Task planning
│       │   └── memory/
│       │       └── manager.ts              # Session memory persistence
│       └── routes/
│           ├── health.ts
│           └── agent.ts                    # All agent API endpoints
├── lib/
│   ├── api-spec/openapi.yaml               # Full OpenAPI 3.1 spec
│   ├── api-client-react/                   # Generated React Query hooks
│   ├── api-zod/                            # Generated Zod schemas
│   └── db/src/schema/agent.ts              # Full agent DB schema
└── scripts/
```

## All 20 Tools

### Web & Research
1. `web_search` — DuckDuckGo web search
2. `browse_web` — URL content extraction (OCR-ready)
3. `http_request` — Call any HTTP API (GET/POST/PUT/DELETE + custom headers)

### Code
4. `write_code` — AI code generation in any language
5. `execute_code` — Execute JavaScript (vm sandbox) or Python (child_process)
6. `debug_code` — Analyze and fix bugs, security issues, code smells

### Build
7. `build_website` — Complete website builder (HTML/CSS/JS)
8. `generate_diagram` — Mermaid (flowchart, sequence, mindmap, gantt, ER, pie, class), Chart.js, SVG
9. `write_document` — Reports, articles, proposals, emails, tutorials, press releases

### Data & Analysis
10. `calculate` — Safe math evaluation
11. `analyze_data` — AI-powered data analysis and insights
12. `process_data` — CSV/JSON parsing: summary, filter, group_by operations
13. `analyze_image` — AI vision: describe images, extract text (OCR), analyze charts

### Content
14. `summarize_text` — Multi-format text summarization (bullets, paragraph, structured)
15. `translate` — Multi-language translation (Arabic, English, French, Spanish, etc.)

### Real-time Data
16. `get_realtime_data` — Live weather (any city), exchange rates, cryptocurrency prices

### Memory & Storage
17. `save_file` — Persist artifacts (code, HTML, documents) to database
18. `list_files` — List task artifacts
19. `store_memory` — Store facts/results in persistent session memory
20. `search_memory` — Semantic search through session memory

## API Endpoints

```
POST /api/agent/run                    # Create + run task (recommended)
POST /api/agent/sessions               # Create session
GET  /api/agent/sessions               # List sessions
GET  /api/agent/sessions/:id           # Get session + tasks
POST /api/agent/tasks                  # Create task
POST /api/agent/tasks/:id/run          # Run existing task
GET  /api/agent/tasks/:id              # Get task + steps + artifacts
GET  /api/agent/tasks/:id/artifacts    # List artifacts
GET  /api/agent/tools                  # List all tools (20)
GET  /api/healthz                      # Health check
```

## Example Usage

```bash
# Create session
curl -X POST /api/agent/sessions -d '{"title":"My Session"}'

# Run agent task
curl -X POST /api/agent/run -d '{
  "sessionId": "...",
  "goal": "Search for the latest AI news and write a summary report in Arabic"
}'
```

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI Integrations key
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI proxy URL

## Key Commands

- `pnpm --filter @workspace/api-server run dev` — Start dev server
- `pnpm --filter @workspace/api-server run build` — Production build
- `pnpm --filter @workspace/db run push` — Push DB schema
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate client/zod
- `pnpm run typecheck` — Full typecheck
