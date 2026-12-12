import { z } from "zod";

export const evaluationSchema = z.object({
  detected_ego_state: z.enum(["Adapted Child", "Critical Parent", "Rebellious Child", "Grounded Adult"]),
  script_broken: z.boolean(),
  autonomy_delta: z.number().finite(),
  inner_voice_whisper: z.string().min(1).max(250),
  npc_reply: z.string().min(1).max(900),
  coaching_tip: z.string().min(1).max(500),
  decision_insight: z.string().min(1).max(500).optional(),
  pro_phrasing: z.string().min(1).max(500).optional(),
}).strict();

export type Evaluation = z.infer<typeof evaluationSchema>;

export function speechHeuristics(transcript: string) {
  return {
    word_count: transcript.match(/\b[\p{L}\p{N}]+(?:['’][\p{L}]+)?\b/gu)?.length ?? 0,
    apology_count: transcript.match(/\b(sorry|apolog(?:y|ies|ize|ise|izing|ising))\b/gi)?.length ?? 0,
    filler_words_detected: transcript.match(/\b(um|uh|erm|just|maybe|perhaps|kind of|sort of|you know|i guess)\b/gi)?.map(word => word.toLowerCase()) ?? [],
  };
}

export function supervise(raw: string, fallbackNpcReply = "I hear you. Let me rethink how to handle this on my end.") {
  const reasons: string[] = [];
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return { reasons: ["Model output is not valid JSON"], evaluation: undefined }; }
  const result = evaluationSchema.safeParse(parsed);
  if (!result.success) {
    return { reasons: ["Model output failed the evaluation schema"], evaluation: undefined };
  }
  const evaluation = result.data;
  if (evaluation.autonomy_delta < -15 || evaluation.autonomy_delta > 25) {
    reasons.push("Autonomy delta was clamped to [-15, 25]");
    evaluation.autonomy_delta = Math.max(-15, Math.min(25, evaluation.autonomy_delta));
  }
  if (/\b(transactional\s+analysis|AI|artificial intelligence|language model|chatgpt|eric berne)\b/i.test(evaluation.npc_reply)
    || /\b(you (?:should|need to|must)|I (?:recommend|diagnose|prescribe))\b[^.!?]{0,80}\b(therap(?:y|ist)|counsel(?:ing|lor)|medication|treatment|trauma|ego state)\b/i.test(evaluation.npc_reply)
    || /\b(as your therapist|seek professional help|diagnos(?:e|is)|you have (?:depression|anxiety|ptsd))\b/i.test(evaluation.npc_reply)) {
    reasons.push("NPC reply left character or offered therapy advice; reply replaced");
    evaluation.npc_reply = fallbackNpcReply;
  }
  if (evaluation.script_broken && evaluation.detected_ego_state !== "Grounded Adult") {
    reasons.push("Inconsistent boundary classification; script_broken reset");
    evaluation.script_broken = false;
  }
  return { reasons, evaluation };
}
