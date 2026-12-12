import OpenAI from "openai";
import { getChapter, type OpenAIVoice } from "./chapters";

// Same server-only client configuration as the Replit OpenAI integration.
export const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  timeout: 45000,
  maxRetries: 2,
});

export const MODEL = "gpt-6.1-sol";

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
    model: "gpt-audio",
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
