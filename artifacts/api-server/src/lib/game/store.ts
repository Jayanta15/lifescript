import { randomUUID } from "node:crypto";
import type { Evaluation } from "./guardrails";

export const OPENING = "Hey, you're still here! Listen, I've got a bit of a situation. That presentation for Monday? I haven't quite finished it. You're so much better at this stuff. Could you just take it home and polish it over the weekend? I'd really owe you one.";

export interface Session {
  session_id: string;
  autonomy: number;
  turn_count: number;
  status: "playing" | "won" | "ended";
  messages: { role: "user" | "assistant"; content: string }[];
  inner_voice_whisper: string;
  session_cost_usd: number;
  redecision?: string;
}
export interface Trace {
  session_id: string;
  turn_id: string;
  timestamp: string;
  raw_transcript: string;
  input_mode: string;
  heuristics: { word_count: number; apology_count: number; filler_words_detected: string[] };
  stt_ms: number;
  llm_ms: number;
  tts_ms: number;
  total_turn_ms: number | null;
  prompt_tokens: number;
  completion_tokens: number;
  estimated_cost_usd: number;
  guardrail_status: "PASS" | "FLAGGED";
  guardrail_reasons: string[];
  raw_llm_output: string;
  evaluation?: Evaluation;
  feedback: "up" | "down" | null;
  timing_status: "awaiting_playback" | "playing" | "text_only" | "playback_failed" | "failed";
  model: string;
  cost_basis: string;
  error?: string;
  audio_error?: string;
}
export interface StoredSession {
  owner: string;
  session: Session;
  expires: number;
  busy: boolean;
  usedTurns: Set<string>;
}
export const sessions = new Map<string, StoredSession>();
// Always retain a bounded local buffer, including when the optional exporter fails.
export const traces: { owner: string; trace: Trace }[] = [];
export function saveTrace(owner: string, trace: Trace) {
  traces.push({ owner, trace });
  if (traces.length > 20) traces.shift();
}
export function createSession(owner: string) {
  for (const [id, value] of sessions) if (value.expires < Date.now()) sessions.delete(id);
  if (sessions.size >= 1000) {
    const oldest = sessions.keys().next().value;
    if (oldest) sessions.delete(oldest);
  }
  const session: Session = {
    session_id: randomUUID(), autonomy: 20, turn_count: 0, status: "playing",
    messages: [{ role: "assistant", content: OPENING }],
    inner_voice_whisper: "If you say no, they won't like you.",
    session_cost_usd: 0,
  };
  sessions.set(session.session_id, { owner, session, expires: Date.now() + 24 * 60 * 60 * 1000, busy: false, usedTurns: new Set() });
  return session;
}
