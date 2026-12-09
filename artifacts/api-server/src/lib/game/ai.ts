import OpenAI from "openai";

// Same server-only client configuration as the Replit OpenAI integration.
export const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  timeout: 45000,
  maxRetries: 2,
});

export const MODEL = "gpt-6.1-sol";

export async function synthesize(text: string, voice: "marcus" | "inner") {
  const response = await openai.chat.completions.create({
    model: "gpt-audio",
    modalities: ["text", "audio"],
    audio: { voice: voice === "marcus" ? "onyx" : "shimmer", format: "wav" },
    messages: [
      { role: "system", content: `Perform text-to-speech. Repeat the supplied text verbatim, without introduction. ${voice === "inner" ? "Speak softly and quietly, as a fleeting inner thought." : "Speak naturally as Marcus, an engaging office colleague."}` },
      { role: "user", content: text },
    ],
  });
  const data = response.choices[0]?.message.audio?.data;
  if (!data) throw new Error("Speech provider returned no audio");
  return { audio_base64: data, audio_mime: "audio/wav" };
}
