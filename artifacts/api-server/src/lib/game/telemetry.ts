import { Langfuse } from "langfuse";
import type { Trace } from "./store";
import { logger } from "../logger";

let exporter: Langfuse | undefined;
// Missing keys are intentionally silent, and exporter failure never blocks a turn.
if (process.env.LANGFUSE_PUBLIC_KEY && process.env.LANGFUSE_SECRET_KEY) {
  try {
    exporter = new Langfuse({
      publicKey: process.env.LANGFUSE_PUBLIC_KEY,
      secretKey: process.env.LANGFUSE_SECRET_KEY,
      baseUrl: process.env.LANGFUSE_BASE_URL ?? "https://cloud.langfuse.com",
      requestTimeout: 3000,
    });
  } catch {
    logger.warn("Optional trace exporter unavailable; using local traces");
  }
}

function safeExport(action: () => void) {
  if (!exporter) return;
  try {
    action();
    void exporter.flushAsync().catch(() => logger.warn("Optional trace export failed; local trace retained"));
  } catch {
    logger.warn("Optional trace export failed; local trace retained");
  }
}

export function exportTurn(trace: Trace, llmStart: Date, llmEnd: Date, ttsStart?: Date, ttsEnd?: Date) {
  safeExport(() => {
    const root = exporter!.trace({
      id: trace.turn_id,
      name: "script-rewriter-turn",
      sessionId: trace.session_id,
      timestamp: new Date(trace.timestamp),
      input: { transcript: trace.raw_transcript, heuristics: trace.heuristics },
      output: trace.evaluation ?? trace.raw_llm_output,
      metadata: {
        session_id: trace.session_id, chapter_id: trace.chapter_id, turn_id: trace.turn_id,
        detected_ego_state: trace.evaluation?.detected_ego_state,
        script_broken: trace.evaluation?.script_broken,
        guardrail_status: trace.guardrail_status,
        guardrail_reasons: trace.guardrail_reasons,
        cost_basis: trace.cost_basis,
      },
    });
    root.span({
      name: "stt", startTime: new Date(llmStart.getTime() - trace.stt_ms), endTime: llmStart,
      metadata: { source: trace.input_mode === "text" ? "text-bypass" : "browser-speech-recognition", client_reported_ms: trace.stt_ms },
    });
    root.generation({
      name: "ta-evaluation-llm", model: trace.model, startTime: llmStart, endTime: llmEnd,
      input: { transcript: trace.raw_transcript, heuristics: trace.heuristics },
      output: trace.raw_llm_output,
      usage: { input: trace.prompt_tokens, output: trace.completion_tokens, totalCost: trace.estimated_cost_usd },
    });
    root.span({
      name: "tts", startTime: ttsStart ?? llmEnd, endTime: ttsEnd ?? llmEnd,
      metadata: { skipped: !ttsStart, error: trace.audio_error },
    });
  });
}

export function exportTraceUpdate(trace: Trace) {
  safeExport(() => {
    exporter!.trace({
      id: trace.turn_id,
      metadata: { total_turn_ms: trace.total_turn_ms, timing_status: trace.timing_status, feedback: trace.feedback },
    });
    if (trace.feedback) exporter!.score({
      id: `${trace.turn_id}-user-evaluation`, traceId: trace.turn_id, name: "evaluation-quality",
      value: trace.feedback === "up" ? 1 : 0, comment: trace.feedback === "down" ? "Flagged for prompt testing" : "Helpful evaluation",
    });
  });
}
