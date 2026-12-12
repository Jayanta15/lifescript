# Life Script

Interactive voice and text scenarios for practicing calm judgment and clear boundaries in high-stakes rooms. Includes a 3-minute Guided Tutorial followed by three tailored tracks (16 total scenarios):

- **Guided Tutorial**: The Friday 5 PM Favor (Workplace Boundaries)
- **Financial Markets & Investing**: 5 scenarios for traders, PMs, analysts, and CIOs
- **Corporate Leadership & Strategy**: 5 scenarios for strategy consultants, VPs, and CXOs
- **Startup Founders & VCs**: 5 scenarios for founders, CEOs, CTOs, and venture partners

Each finished room unlocks a personalized turn-by-turn **Game Tape** (with turning point highlights and pro-level phrasing), a post-play psychological and decision-making debrief, and live PostgreSQL-backed **Peer Benchmarks** plus an `/insights` dashboard.

## Requirements

- Node.js 22+ (tested on Node 24)
- pnpm 10+
- PostgreSQL database (`DATABASE_URL`)
- OpenAI API key (`OPENAI_API_KEY`)

## Quick Start (Local)

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Create a local environment file from the template (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL` and `OPENAI_API_KEY` in `.env`, then export them in your shell.

3. Push the PostgreSQL schema:
   ```bash
   pnpm run db:push
   ```

4. Build and run in production mode (serves both the React app and `/api` on one port):
   ```bash
   pnpm run build
   pnpm start
   ```
   Open `http://localhost:8080`.

### Local Development Mode (Hot Reload)

Run the API server and Vite frontend in two terminals:

```bash
# Terminal 1: API server on port 8080
PORT=8080 pnpm --filter @workspace/api-server run dev

# Terminal 2: Frontend on port 5173 (auto-proxies /api to localhost:8080)
pnpm --filter @workspace/script-rewriter run dev
```

## Deploy with Docker (Render, Railway, Fly.io, Cloud Run, VPS)

```bash
docker build -t lifescript .
docker run -p 8080:8080 \
  -e DATABASE_URL="postgresql://..." \
  -e OPENAI_API_KEY="sk-..." \
  lifescript
```

Before first launch on a fresh database, run `pnpm run db:push` against your production `DATABASE_URL` to create the analytics tables (`analytics_sessions`, `analytics_turns`, `benchmark_subscribers`).

## Environment Variables

See `.env.example` for the full list of required and optional variables. No secrets are stored in this repository.
