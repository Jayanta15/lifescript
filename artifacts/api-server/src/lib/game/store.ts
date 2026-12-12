import { randomUUID } from "node:crypto";
import type { Evaluation } from "./guardrails";
import { getChapter } from "./chapters";

export interface TurnReview {
  turn_number: number;
  player_line: string;
  npc_reply: string;
  detected_ego_state: Evaluation["detected_ego_state"];
  autonomy_delta: number;
  autonomy_after: number;
  script_broken: boolean;
  coaching_tip: string;
  decision_insight?: string;
  pro_phrasing?: string;
}

export interface Session {
  session_id: string;
  chapter_id: string;
  autonomy: number;
  turn_count: number;
  status: "playing" | "won" | "ended";
  messages: { role: "user" | "assistant"; content: string }[];
  turn_history: TurnReview[];
  inner_voice_whisper: string;
  session_cost_usd: number;
  redecision?: string;
}
export interface Trace {
  session_id: string;
  chapter_id?: string;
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
export function createSession(owner: string, chapterId?: string) {
  for (const [id, value] of sessions) if (value.expires < Date.now()) sessions.delete(id);
  if (sessions.size >= 1000) {
    const oldest = sessions.keys().next().value;
    if (oldest) sessions.delete(oldest);
  }
  const chapter = getChapter(chapterId);
  const session: Session = {
    session_id: randomUUID(),
    chapter_id: chapter.id,
    autonomy: 20,
    turn_count: 0,
    status: "playing",
    messages: [{ role: "assistant", content: chapter.opening_line }],
    turn_history: [],
    inner_voice_whisper: chapter.initial_whisper,
    session_cost_usd: 0,
  };
  sessions.set(session.session_id, { owner, session, expires: Date.now() + 24 * 60 * 60 * 1000, busy: false, usedTurns: new Set() });
  return session;
}
