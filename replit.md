# Zanix AI Agent

## Overview

Zanix is an advanced autonomous AI agent (similar to Manus) capable of completing complex tasks by reasoning step-by-step and using a set of powerful tools. Built on a pnpm monorepo with TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, `drizzle-zod`
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2 for agent, gpt-5-mini for planning/summarization)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   └── api-server/                 # Express API server - main agent backend
│       └── src/
│           ├── agent/              # Core agent infrastructure
│           │   ├── tools/          # Tool implementations (10 tools)
│           │   │   ├── registry.ts         # Tool registry & OpenAI format conversion
│           │   │   ├── web-search.ts       # DuckDuckGo web search
│           │   │   ├── browse-web.ts       # URL content extraction
│           │   │   ├── code-writer.ts      # AI code generation
│           │   │   ├── website-builder.ts  # Complete website generation
│           │   │   ├── text-summarizer.ts  # Text summarization
│           │   │   ├── file-manager.ts     # Artifact persistence
│           │   │   ├── calculator.ts       # Safe math evaluation
│           │   │   ├── data-analyzer.ts    # Data analysis & insights
│           │   │   └── translator.ts       # Multi-language translation
│           │   ├── executor/
│           │   │   ├── runner.ts           # Main agent execution loop (ReAct pattern)
│           │   │   └── planner.ts          # Task planning
│           │   └── memory/
│           │       └── manager.ts          # Session memory persistence
│           └── routes/
│               ├── health.ts       # Health check
│               └── agent.ts        # All agent API endpoints
├── lib/
│   ├── api-spec/openapi.yaml       # Full OpenAPI 3.1 spec with agent endpoints
│   ├── api-client-react/           # Generated React Query hooks
│   ├── api-zod/                    # Generated Zod schemas
│   └── db/src/schema/agent.ts      # Agent DB schema (sessions, tasks, steps, memory, artifacts)
└── scripts/
```

## Agent Architecture

### Execution Model (ReAct Pattern)
The agent uses the ReAct (Reason + Act) pattern:
1. Receives a goal
2. Thinks about what to do
3. Calls a tool
4. Observes the result
5. Repeats until the goal is achieved (max 15 iterations)

### Database Schema
- `agent_sessions` — conversation sessions
- `agent_tasks` — tasks with goals and status
- `agent_steps` — detailed execution steps with tool inputs/outputs
- `agent_memory` — persistent key-value memory per session
- `agent_artifacts` — saved files/code/websites generated

### Available Tools (10 total)
1. `web_search` — DuckDuckGo search
2. `browse_web` — URL content extraction
3. `write_code` — AI code generation (any language)
4. `build_website` — Complete website builder (HTML/CSS/JS)
5. `summarize_text` — Multi-format text summarization
6. `save_file` — Persist artifacts to database
7. `list_files` — List task artifacts
8. `calculate` — Safe math evaluation
9. `analyze_data` — Data analysis & insights
10. `translate` — Multi-language translation

## API Endpoints

### Sessions
- `POST /api/agent/sessions` — Create session
- `GET /api/agent/sessions` — List sessions
- `GET /api/agent/sessions/:id` — Get session with tasks

### Tasks
- `POST /api/agent/tasks` — Create task
- `POST /api/agent/tasks/:id/run` — Run existing task
- `GET /api/agent/tasks/:id` — Get task details + steps + artifacts
- `GET /api/agent/tasks/:id/artifacts` — List artifacts

### Execution
- `POST /api/agent/run` — Create + run task in one call (recommended)
- `GET /api/agent/tools` — List available tools

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI Integrations key
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI proxy URL

## Key Commands

- `pnpm --filter @workspace/api-server run dev` — Start dev server
- `pnpm --filter @workspace/api-server run build` — Production build
- `pnpm --filter @workspace/db run push` — Push DB schema
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate API client/zod
- `pnpm run typecheck` — Full typecheck
