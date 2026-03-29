# Zanix AI Agent

## Overview

Zanix is an autonomous multi-agent AI system (comparable to Manus and beyond). Complex tasks are automatically decomposed into parallel sub-tasks and executed simultaneously by specialized sub-agents, then synthesized into a single final answer.

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: 24 / **TypeScript**: 5.9
- **API**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod + drizzle-zod
- **AI**: OpenAI via Replit AI Integrations (gpt-5.2)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (ESM bundle)

## Architecture: Multi-Agent Orchestration

```
 User Goal
     │
     ▼
┌─────────────────────────────────────────┐
│           Orchestrator Engine            │
│  - Decomposes goal into N sub-tasks      │
│  - Assigns specialization to each        │
│  - Identifies independent vs dependent   │
└───────────────┬─────────────────────────┘
                │
     ┌──────────┼──────────┐
     ▼          ▼          ▼      ← Promise.all (parallel)
┌────────┐ ┌────────┐ ┌────────┐
│Researcher│ │ Coder  │ │Fetcher │
│Sub-Agent │ │Sub-Agent│ │Sub-Agent│
└────┬───┘ └────┬───┘ └────┬───┘
     └──────────┼──────────┘
                ▼
     ┌─────────────────────┐
     │  Result Synthesizer  │
     │  (gpt-5.2 fusion)   │
     └─────────────────────┘
                │
                ▼
         Final Answer
```

## Project Structure

```
artifacts-monorepo/
├── artifacts/
│   └── api-server/src/
│       ├── agent/
│       │   ├── tools/              # 21 Professional Tools
│       │   │   ├── registry.ts             # Tool registry
│       │   │   ├── web-search.ts           # DuckDuckGo search
│       │   │   ├── browse-web.ts           # URL extraction
│       │   │   ├── code-writer.ts          # AI code generation
│       │   │   ├── code-executor.ts        # JS/Python execution
│       │   │   ├── code-debugger.ts        # Bug detection & fix
│       │   │   ├── website-builder.ts      # Complete website builder
│       │   │   ├── text-summarizer.ts      # Multi-format summarizer
│       │   │   ├── file-manager.ts         # Artifact persistence
│       │   │   ├── calculator.ts           # Safe math evaluation
│       │   │   ├── data-analyzer.ts        # AI data analysis
│       │   │   ├── translator.ts           # Multi-language translation
│       │   │   ├── http-client.ts          # Generic HTTP calls
│       │   │   ├── realtime-data.ts        # Weather/crypto/forex live
│       │   │   ├── image-analyzer.ts       # GPT Vision / OCR
│       │   │   ├── structured-data.ts      # CSV/JSON processing
│       │   │   ├── diagram-generator.ts    # Mermaid/Chart.js/SVG
│       │   │   ├── document-writer.ts      # Reports/articles/emails
│       │   │   ├── memory-search.ts        # Session memory store/search
│       │   │   └── spawn-agents.ts         # Multi-agent spawning
│       │   ├── executor/
│       │   │   ├── runner.ts               # ReAct loop (single agent)
│       │   │   ├── sub-agent.ts            # Specialized sub-agent runner
│       │   │   ├── orchestrator.ts         # Decompose + parallel execute
│       │   │   └── planner.ts              # Task planning
│       │   └── memory/
│       │       └── manager.ts              # Session memory persistence
│       └── routes/
│           ├── health.ts
│           └── agent.ts                    # All API endpoints
├── lib/
│   ├── api-spec/openapi.yaml               # Full OpenAPI 3.1 spec
│   ├── api-client-react/                   # Generated React Query hooks
│   ├── api-zod/                            # Generated Zod schemas
│   └── db/src/schema/
│       ├── agent.ts                        # Agent DB schema
│       └── orchestration.ts               # Multi-agent DB schema
```

## All 21 Tools

### Web & Research
1. `web_search` — DuckDuckGo web search
2. `browse_web` — URL content extraction
3. `http_request` — Any HTTP API (GET/POST/PUT/DELETE)

### Code
4. `write_code` — AI code generation (any language)
5. `execute_code` — Execute JavaScript (vm) or Python (process)
6. `debug_code` — Analyze bugs, security issues, code smells

### Build
7. `build_website` — Complete HTML/CSS/JS website
8. `generate_diagram` — Mermaid (flowchart, sequence, gantt, pie, ER, class), Chart.js, SVG
9. `write_document` — Reports, articles, emails, proposals, tutorials

### Data & Analysis
10. `calculate` — Safe math evaluation
11. `analyze_data` — AI-powered data analysis
12. `process_data` — CSV/JSON: filter, group_by, summary
13. `analyze_image` — GPT Vision: describe, OCR, chart analysis

### Content
14. `summarize_text` — bullets, paragraph, structured formats
15. `translate` — Arabic, English, French, Spanish, Chinese…

### Real-time Data
16. `get_realtime_data` — Live weather, exchange rates, crypto prices

### Memory & Storage
17. `save_file` — Persist artifacts (code, HTML, docs) to DB
18. `list_files` — List task artifacts
19. `store_memory` — Session memory persistence
20. `search_memory` — Semantic memory search

### Multi-Agent
21. `spawn_agents` — Spawn up to 6 parallel specialized sub-agents

## Agent Specializations

| Role | Tools Available | Best For |
|------|-----------------|----------|
| `researcher` | web_search, browse_web, summarize, translate, memory | Information gathering |
| `coder` | write_code, execute_code, debug_code, calculate | Software development |
| `builder` | build_website, write_code, generate_diagram, write_document | Creative assets |
| `analyst` | analyze_data, process_data, calculate, generate_diagram | Data science |
| `fetcher` | http_request, get_realtime_data, browse_web, analyze_image | Live data |
| `writer` | write_document, summarize, translate, analyze_data | Content creation |
| `generalist` | ALL tools | Complex mixed tasks |

## API Endpoints

### Single Agent
```
POST /api/agent/run                    # Create + run task (single agent)
POST /api/agent/sessions               # Create session
GET  /api/agent/sessions               # List sessions
GET  /api/agent/sessions/:id           # Get session + tasks
POST /api/agent/tasks                  # Create task
POST /api/agent/tasks/:id/run          # Run existing task
GET  /api/agent/tasks/:id              # Get task + steps + artifacts
GET  /api/agent/tools                  # List all 21 tools
```

### Multi-Agent Orchestration
```
POST /api/agent/orchestrate            # Start orchestration (async, fire-and-forget)
POST /api/agent/orchestrate/sync       # Run orchestration (sync, wait for result)
GET  /api/agent/orchestrations         # List all orchestrations
GET  /api/agent/orchestrations/:id     # Get status + sub-agent results
```

## Usage Examples

### Single Agent
```bash
curl -X POST /api/agent/run -d '{
  "sessionId": "...",
  "goal": "اعطني سعر البيتكوين والطقس في الرياض"
}'
```

### Multi-Agent Orchestration
```bash
curl -X POST /api/agent/orchestrate/sync -d '{
  "sessionId": "...",
  "goal": "ابحث عن أخبار الذكاء الاصطناعي واكتب كود Bubble Sort واجلب سعر البيتكوين",
  "maxAgents": 3
}'
# Result: 3 parallel agents run simultaneously → synthesized final answer
```

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY` — Replit AI key
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Replit AI proxy URL
- `SESSION_SECRET` — Session secret

## DB Schema Tables

- `agent_sessions` — User sessions
- `agent_tasks` — Individual tasks
- `agent_steps` — ReAct reasoning steps
- `agent_artifacts` — File outputs
- `agent_memory` — Session memory
- `orchestrations` — Multi-agent runs
- `sub_agent_runs` — Individual sub-agent execution records
- `shared_memory_bus` — Cross-agent communication

## Key Commands

```bash
pnpm --filter @workspace/api-server run dev    # Dev server
pnpm --filter @workspace/api-server run build  # Production build
pnpm --filter @workspace/db run push           # Push DB schema
pnpm --filter @workspace/api-spec run codegen  # Regenerate client
pnpm run typecheck                             # Full typecheck
```
