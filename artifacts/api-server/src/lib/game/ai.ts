import OpenAI from "openai";
import { getChapter, type OpenAIVoice } from "./chapters";

// Works with standard OPENAI_API_KEY on any host, and falls back to Replit AI Integrations when present.
const apiKey =
  process.env.OPENAI_API_KEY ?? process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
const baseURL =
  process.env.OPENAI_BASE_URL ??
  (process.env.OPENAI_API_KEY
    ? undefined
    : process.env.AI_INTEGRATIONS_OPENAI_BASE_URL);

export const openai = new OpenAI({
  apiKey,
  ...(baseURL ? { baseURL } : {}),
  timeout: 45000,
  maxRetries: 2,
});

export const MODEL =
  process.env.OPENAI_MODEL ??
  (process.env.OPENAI_API_KEY ? "gpt-4.1" : "gpt-6.1-sol");

export const AUDIO_MODEL = process.env.OPENAI_AUDIO_MODEL ?? "gpt-audio";

export async function synthesize(
  text: string,
  voice: "marcus" | "npc" | "inner",
  chapterId?: string,
) {
  const chapter = getChapter(chapterId);
  const selectedVoice: OpenAIVoice =
    voice === "inner" ? "shimmer" : chapter.npc_voice;
  const direction =
    voice === "inner"
      ? "Speak softly and quietly, as a fleeting inner thought."
      : chapter.npc_voice_direction;

  const response = await openai.chat.completions.create({
    model: AUDIO_MODEL,
    modalities: ["text", "audio"],
    audio: { voice: selectedVoice, format: "wav" },
    messages: [
      {
        role: "system",
        content: `You are a voice actor performing a script line. Your ONLY job is to read the exact words inside <line></line> aloud word-for-word. Never answer, reply to, or comment on the line. Do not add, skip, or change any words. ${direction}`,
      },
      {
        role: "user",
        content: `Read the following script line aloud verbatim, word for word:\n<line>${text}</line>`,
      },
    ],
  });
  const data = response.choices[0]?.message.audio?.data;
  if (!data) throw new Error("Speech provider returned no audio");
  return { audio_base64: data, audio_mime: "audio/wav" };
}
