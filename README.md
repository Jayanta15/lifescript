# Life Script

**A voice AI application exploring schema-validated LLM evaluations,
speech heuristics, response guardrails, and end-to-end turn observability.**

Life Script uses a short boundary-setting narrative as a concrete testbed for
evaluating spoken responses. Chapter 1, **The Friday 5 PM Favor**, places the
player opposite Marcus, a colleague trying to hand over his unfinished
presentation before a long weekend. Each response produces a structured
evaluation, an adaptive character reply, and an inspectable trace.

This is an educational fictional experience inspired by Transactional Analysis.
It is not therapy, diagnosis, or a substitute for professional care.

## Technical highlights

- **Structured online evaluations:** the LLM returns an ego-state classification,
  boundary-setting decision, bounded autonomy adjustment, coaching feedback,
  and the next character response in one JSON object.
- **Speech-aware inputs:** deterministic word, apology, and filler counts are
  supplied to the evaluator alongside the transcript and conversation history.
- **Supervisory guardrails:** Zod validates the output; invalid JSON is rejected,
  numerical deltas are clamped, inconsistent labels are corrected, and matching
  out-of-character or clinical replies are replaced and flagged.
- **Voice AI pipeline:** browser speech recognition for input, a text model for
  evaluation, and generated AI speech for output. Text input bypasses recognition.
- **Playback-aware latency:** independent STT, evaluation, and synthesis
  measurements, plus a client measurement ending at actual audio playback,
  rather than when the server merely finishes generating the response.
- **Inspectable observability:** correlated session/turn IDs, raw model output,
  token usage, configurable cost estimates, guardrail reasons, and feedback
  labels in a collapsed developer drawer.
- **Optional Langfuse export:** official SDK integration for trace observations
  and feedback scores, with a bounded in-memory buffer when no keys are present.
- **Typed full stack:** React/Vite, Tailwind, TanStack Query, Express, TypeScript,
  OpenAPI-generated client hooks, and generated request/response validation.

## Turn pipeline

```text
Microphone -> browser SpeechRecognition -> final transcript
Text input ------------------------------> transcript (STT = 0)
    -> speech heuristics + conversation history + server game state
    -> LLM structured evaluation and NPC reply
    -> JSON/schema + supervisory checks
    -> optional AI speech generation
    -> response + trace
    -> browser audio "playing" event
    -> PATCH measured end-to-end timing onto the trace
```

The server owns autonomy, turn count, chapter completion, and history.
The client supplies a unique turn UUID and reports browser-only timing.
Duplicate IDs and concurrent game turns are rejected to avoid double progression.
Evaluation failure produces a failed trace without consuming a game turn.
Speech-generation failure leaves the evaluated text response available.

## Evaluation contract

An illustrative response, not a benchmark result:

```json
{
  "detected_ego_state": "Grounded Adult",
  "script_broken": true,
  "autonomy_delta": 25,
  "inner_voice_whisper": "I can say no and still be considerate.",
  "npc_reply": "Okay, I hear you. I'll finish the presentation myself.",
  "coaching_tip": "You stated a clear boundary without taking over his responsibility."
}
```

The allowed classifications are `Adapted Child`, `Critical Parent`,
`Rebellious Child`, and `Grounded Adult`. The schema requires every evaluation
field and rejects unexpected keys. Supervisory checks enforce the `[-15, +25]`
delta range, and reset `script_broken` when it conflicts with a non-Adult label.
Raw model output remains in the trace alongside the supervised evaluation so
developers can distinguish what the model generated from what the game accepted.

### What “evals” means in this project

These are **online, turn-level LLM judgments**, not an independently validated
psychological assessment. The same model call evaluates the player and generates
the next character reply; it is not a separate independent judge.

Thumbs up/down feedback can identify cases worth copying into a future regression
dataset. The project does **not** yet include an offline evaluation runner,
a labeled benchmark dataset, calibrated quality scores, or an automated
prompt-comparison suite. No accuracy or clinical-efficacy claim is made.
The lightweight reply checks are deterministic patterns, not a general-purpose
safety classifier.

## Run

Use the existing **API Server** and **web** workflows.
The web app is served at `/`; backend routes are under `/api`.
The current development setup targets Replit's managed workflows and path-based
proxy. A non-Replit setup must provide equivalent environment configuration and
route `/api` to Express while serving the frontend at `/`.

```sh
pnpm install
pnpm run typecheck
```

Open the preview, choose **Step into the breakroom**, then speak or type.
Autonomy begins at 20%. Reach at least 80% with a grounded boundary within
five turns to unlock the positive ending. Replay starts a fresh session.

## AI and voice configuration

OpenAI access uses Replit AI Integrations. The integration supplies these
server-only variables automatically:

- `AI_INTEGRATIONS_OPENAI_BASE_URL`
- `AI_INTEGRATIONS_OPENAI_API_KEY`

No personal `OPENAI_API_KEY` is needed. AI usage consumes Replit credits.
The evaluator uses `gpt-6.1-sol`; AI voice acting uses `gpt-audio`.
No API keys are sent to the frontend.

Voice input uses browser `SpeechRecognition` or `webkitSpeechRecognition`,
as requested. Browser support varies; microphone access requires permission
and a secure context. Recognition may use the browser vendor's remote service.
Unsupported or denied microphone access switches to text with an explanation.
Voice output uses generated AI audio, not browser speech synthesis.
Audio playback blocked by the browser offers an explicit playback button.
The inner voice is optional and off by default.

## Developer telemetry

Open **Telemetry / Trace** in the bottom corner. The drawer starts collapsed.
It shows actual turn data, JSON, guardrail reasons, feedback, token counts,
and latency badges. Copy a trace to preserve an example for prompt evaluation.
Thumbs up/down saves feedback on the retained server trace.

### Measurement definitions

- `stt_ms`: client-measured time from speech end to recognition result; zero for text.
- `llm_ms`: server monotonic duration of evaluation, including SDK retries.
- `tts_ms`: server monotonic duration of NPC speech generation, including retries.
- `total_turn_ms`: client-measured time from speech end, or text submission,
  to the audio element's actual `playing` event. It is not a sum of server timings.
- `total_turn_ms` remains `null` if playback is pending, muted, unavailable, or blocked.
  `timing_status` makes that distinction explicit. A later successful playback
  updates the measurement.
- Browser timings are client-reported. They are useful diagnostics, not trusted
  billing or security measurements. Recognition spans exported to Langfuse are
  aligned approximately to server receive time; their durations come from the client.
- Badge thresholds: green below 1500 ms, yellow below 3000 ms, red at or above 3000 ms.

### Cost estimates

Set these **nonsecret pricing configuration values** using verified prices for
your evaluation model:

- `LLM_INPUT_USD_PER_MILLION`
- `LLM_OUTPUT_USD_PER_MILLION`

The calculation is `(prompt_tokens * input_rate + completion_tokens * output_rate) / 1,000,000`.
The UI shows **Not configured** rather than a misleading zero-dollar cost when
rates are missing. In that case the numeric cost fields are zero placeholders
and `cost_basis` begins with `Unpriced:`.

Configured estimates cover evaluation tokens only. They exclude AI speech,
Replit credit conversion, taxes, and any other provider/platform billing.
The drawer's session cost is the sum of those evaluation estimates, including
schema-rejected evaluations when token usage was returned.

### Optional Langfuse Cloud

Add these through Secrets, then restart the API workflow:

- `LANGFUSE_PUBLIC_KEY`
- `LANGFUSE_SECRET_KEY`
- `LANGFUSE_BASE_URL` (optional; defaults to `https://cloud.langfuse.com`)

The official `langfuse` SDK exports a root trace per turn, `stt`,
`ta-evaluation-llm`, and `tts` observations, evaluation token usage, session
metadata, guardrail results, playback updates, and user evaluation scores.
Export runs asynchronously. Missing credentials require no setup and do not
log warnings. Export failures do not interrupt gameplay.

**Privacy:** Enabling Langfuse sends raw player transcripts, speech heuristics,
and model responses to the configured Langfuse project. Leave it unconfigured
unless you intend to collect that content and have appropriate user consent.

## Local retention and API

The server retains the **last 20 turn traces in memory**, even if Langfuse is
enabled, and serves only traces belonging to the current browser's HttpOnly
ownership cookie. Other browsers cannot retrieve them by guessing a session
or turn ID. Do not log the cookie or share raw transcripts indiscriminately.

Sessions are also in memory, expire after 24 hours, and are capped at 1000.
Restarting the server clears sessions and local traces. Multiple server
instances do not share this state; use a single instance for this version.
Local storage retains only the session ID so the
app can restore a session while the server still holds it.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/sessions` | Start a game with a server-generated session ID |
| `GET /api/sessions/:sessionId` | Restore the current browser's game |
| `POST /api/sessions/:sessionId/turns` | Evaluate a unique turn and optionally generate speech |
| `GET /api/traces` | Retrieve retained traces for this browser |
| `PATCH /api/traces/:turnId` | Save feedback or client playback measurement |
| `POST /api/speech` | Speak the opening or an optional inner thought |

Turn IDs are UUIDs. Duplicate submissions, concurrent turns, and turns after
an ending are rejected. Invalid evaluation JSON is flagged and recorded without
advancing the game. Out-of-range autonomy changes are clamped. Out-of-character
or explicitly clinical NPC replies are flagged and replaced with safe dialogue.
This lightweight supervisory check is not a comprehensive clinical safety system.

The API includes basic per-browser write throttling and origin checks. This is
not a hardened public abuse-prevention system: anonymous clients can create new
cookies. Before a high-traffic public launch, enforce upstream spending limits
and ingress rate limits. The game intentionally has no account/login requirement.

## Development

The API contract lives in `lib/api-spec/openapi.yaml`. After changing it:

```sh
pnpm --filter @workspace/api-spec run codegen
pnpm run typecheck
```

Backend routes are in `artifacts/api-server/src/routes/game.ts`; game evaluation,
guardrails, memory retention, and Langfuse export are separate modules under
`artifacts/api-server/src/lib/game/`. The frontend is in
`artifacts/script-rewriter`.
