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
   Fill in `DATABASE_URL`, `OPENAI_API_KEY`, and `EVAL_MODEL=gpt-4.1` in `.env`, then load them into your shell.

3. Push the PostgreSQL schema:
   ```bash
   pnpm run db:push
   ```

4. Build and start in one command (serves both the React frontend and `/api` on `PORT`):
   ```bash
   pnpm run build:start
   ```
   Open `http://localhost:8080`.

### Local Development Mode (Hot Reload)

Run the API server and Vite frontend in two terminals:

```bash
# Terminal 1: API server on port 8080
PORT=8080 pnpm --filter @workspace/api-server run dev

# Terminal 2: Frontend on port 5173 (proxies /api to http://localhost:8080)
pnpm --filter @workspace/script-rewriter run dev
```

## Deploy outside Replit

Life Script runs as a single Node.js web service (Express serving `/api` and the built React SPA) backed by one PostgreSQL database.

### 1. Environment variables

Set these on your host (see `.env.example` for every optional variable):

- `DATABASE_URL`: PostgreSQL connection string (required)
- `OPENAI_API_KEY`: Your OpenAI API key (required)
- `EVAL_MODEL`: Set to `gpt-4.1` (or `gpt-4.1-mini`) when calling OpenAI directly
- `AUDIO_MODEL`: `gpt-audio` (default)
- `NODE_ENV`: `production`
- `PORT`: `8080` (or the port injected by your host)
- `BASE_PATH`: `/` (default)
- Optional: `OPENAI_BASE_URL`, `LLM_INPUT_USD_PER_MILLION`, `LLM_OUTPUT_USD_PER_MILLION`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL`, `LOG_LEVEL`

### 2. Database setup and restoring a backup

On a fresh PostgreSQL database, push the Drizzle schema first:

```bash
DATABASE_URL="postgresql://..." pnpm run db:push
```

If you exported a backup dump from Replit (`backups/lifescript_dump.sql`), restore it into your new database (or restore directly into an empty database before running `db:push`):

```bash
psql "$DATABASE_URL" < backups/lifescript_dump.sql
```

### 3. Build and run commands (Node host)

- **Build command**: `pnpm install --frozen-lockfile && pnpm run build`
- **Start command**: `pnpm start` (or `pnpm run build:start` for build + start in one step)
- **Health check path**: `/api/healthz`

### 4. Deploy on Render (Blueprint)

This repo includes `render.yaml`, which provisions both the Docker web service and a PostgreSQL database:

1. In Render, click **New -> Blueprint** and select `Jayanta15/lifescript`.
2. Enter your `OPENAI_API_KEY` when prompted.
3. After the database is created, run `pnpm run db:push` (or restore `backups/lifescript_dump.sql`) against the Render database connection string.

### 5. Deploy with Docker (Railway, Fly.io, Cloud Run, VPS)

```bash
docker build -t lifescript .
docker run -p 8080:8080 \
  -e DATABASE_URL="postgresql://..." \
  -e OPENAI_API_KEY="sk-..." \
  -e EVAL_MODEL="gpt-4.1" \
  lifescript
```
