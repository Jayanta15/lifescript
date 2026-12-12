# Life Script

Interactive voice and text roleplay for practicing calm judgment and boundaries in high-stakes rooms across Financial Markets, Corporate Leadership, and Startup Founders & VCs.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` : run the API server (defaults to port 8080)
- `pnpm --filter @workspace/script-rewriter run dev` : run the Vite frontend (defaults to port 5173, proxies `/api` to `API_URL`)
- `pnpm run typecheck` : full TypeScript check across all workspace packages
- `pnpm run build` : typecheck + build frontend (`dist/public`) and API server (`dist/index.mjs`)
- `pnpm start` : serve both the built SPA and `/api` from one Express server on `PORT`
- `pnpm run build:start` : build and start in one command
- `pnpm --filter @workspace/api-spec run codegen` : regenerate React Query hooks and Zod schemas from `lib/api-spec/openapi.yaml`
- `pnpm run db:push` : push Drizzle schema changes to PostgreSQL (`DATABASE_URL`)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19, Vite 7, Tailwind CSS v4, Wouter, TanStack Query
- API: Express 5, OpenAI SDK (`EVAL_MODEL` + `AUDIO_MODEL` via `gpt-audio`), Pino logging, optional Langfuse tracing
- DB: PostgreSQL + Drizzle ORM (`@workspace/db`)
- Validation & Codegen: OpenAPI 3.1 + Orval (`@workspace/api-zod`, `@workspace/api-client-react`)
- Build: esbuild (ESM bundle) + Vite static SPA bundle

## Where things live

- `lib/api-spec/openapi.yaml` : source-of-truth OpenAPI contract
- `lib/db/src/schema/analytics.ts` : PostgreSQL tables (`analytics_sessions`, `analytics_turns`, `benchmark_subscribers`)
- `artifacts/api-server/src/lib/game/chapters.ts`, `chapters-corporate.ts`, `chapters-founders.ts` : 16 playable scenarios (1 tutorial + 3 role tracks x 5 rooms) and system prompt builder
- `artifacts/api-server/src/lib/game/ai.ts` : OpenAI client and verbatim `<line>` voice-actor TTS wrapper
- `artifacts/api-server/src/lib/game/guardrails.ts` : Zod evaluation schema, speech heuristics, and reply supervision
- `artifacts/api-server/src/lib/game/analytics.ts` : PostgreSQL analytics aggregation and benchmark opt-in storage
- `artifacts/api-server/src/routes/game.ts`, `analytics.ts` : session, turn, speech, trace, analytics, and opt-in routes
- `artifacts/script-rewriter/src/pages/library.tsx` : guided tutorial onboarding and profile-filtered library
- `artifacts/script-rewriter/src/pages/chapter-one.tsx` : live voice/text scene, collapsible log, personalized Game Tape, concept debrief, peer benchmarks, and optional email opt-in
- `artifacts/script-rewriter/src/pages/insights.tsx` : `/insights` anonymized analytics dashboard

## Architecture decisions

- **Experience first, concepts after play**: Library cards and chapter intros stay spoiler-free; Transactional Analysis, skill-vs-luck, and game theory concepts unlock only in the post-play debrief.
- **Privacy-preserving analytics**: Raw player transcripts are never written to PostgreSQL analytics tables; player cookies are SHA-256 hashed, and optional benchmark-report emails live in a separate `benchmark_subscribers` table.
- **Honest telemetry**: `total_turn_ms` is measured to the actual audio `playing` event; pricing shows "Not configured" unless `LLM_INPUT_USD_PER_MILLION` and `LLM_OUTPUT_USD_PER_MILLION` are set; `/api/traces` is scoped per browser via an HttpOnly cookie.
- **Portable single-server production**: Express serves `/api` and automatically serves `artifacts/script-rewriter/dist/public` with SPA fallback when present, so the app deploys cleanly anywhere via `pnpm run build:start`, Docker, or `render.yaml`.

## Product

- Guided 3-minute tutorial (**The Friday 5 PM Favor**) with live step-by-step walkthrough hints and a post-tutorial profile picker.
- Three role tracks (**Financial Markets & Investing**, **Corporate Leadership & Strategy**, **Startup Founders & VCs**) with 5 escalating scenarios each.
- Click-to-record voice input with review/edit before sending, collapsible live conversation log, personalized turn-by-turn **Game Tape** with turning-point highlights and pro-level phrasing, and an `/insights` dashboard.

## User preferences

- Product name is **Life Script**.
- Do not use em dashes in copy or explanations.
- Keep pre-play screens free of framework/book names (reveal concepts only in the post-play debrief).

## Gotchas

- `gpt-audio` via `chat.completions` will answer questions instead of reading them unless wrapped in `<line>...</line>` tags with explicit voice-actor instructions (`ai.ts`).
- Always run `pnpm --filter @workspace/api-spec run codegen` after editing `lib/api-spec/openapi.yaml`.
- When deploying outside Replit with a standard `OPENAI_API_KEY`, set `EVAL_MODEL=gpt-4.1` (or another standard OpenAI chat model).
