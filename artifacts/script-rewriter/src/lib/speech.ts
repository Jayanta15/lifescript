// Minimal local types for the vendor-prefixed Web Speech recognition API.
export interface SRAlternative { transcript: string }
export interface SRResult { isFinal: boolean; length: number; [i: number]: SRAlternative }
export interface SRResultList { length: number; [i: number]: SRResult }
export interface SREvent { resultIndex: number; results: SRResultList }
export interface SRErrorEvent { error: string; message?: string }
export interface SRInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: SRErrorEvent) => void) | null;
  onend: (() => void) | null;
  onspeechend: (() => void) | null;
  onstart: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SRCtor = new () => SRInstance;

export function getRecognitionCtor(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function describeSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was declined. Switched to typing.";
    case "no-speech":
      return "No speech was heard. Try again, or type instead.";
    case "audio-capture":
      return "No microphone was found. Switched to typing.";
    case "network":
      return "Speech recognition needs a network connection. Switched to typing.";
    default:
      return "Voice input stopped unexpectedly. Switched to typing.";
  }
}

export function b64ToUrl(b64: string, mime: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mime || "audio/wav" }));
}

export const SESSION_KEY = "script-rewriter:session";
