import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useStartSession,
  useGetSession,
  getGetSessionQueryKey,
  useSubmitTurn,
  useGenerateSpeech,
  useUpdateTrace,
  getGetTracesQueryKey,
  type Evaluation,
  type GameSession,
  type TurnTrace,
} from "@workspace/api-client-react";
import { Mic, Keyboard, Volume2, VolumeX, Send, RotateCcw, Play, Feather, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Waveform } from "@/components/game/waveform";
import { AutonomyMeter } from "@/components/game/autonomy-meter";
import { TelemetryDrawer } from "@/components/game/telemetry-drawer";
import { SESSION_KEY, b64ToUrl, describeSpeechError, getRecognitionCtor, type SRInstance } from "@/lib/speech";

type Speaker = "marcus" | "inner" | null;
type Pending = { turnId: string; t0: number } | null;
type PlaybackHooks = { onPlaying?: () => void; onFail?: () => void; onEnded?: () => void };

const OLD_SCRIPT = "\u201cYeah, of course. Sorry, I can stay. It's fine, really.\u201d";

export default function ChapterOne() {
  const qc = useQueryClient();
  const [sessionId, setSessionId] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [expired, setExpired] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [whisperOn, setWhisperOn] = useState(false);
  const [mode, setMode] = useState<"voice" | "text">(() => (getRecognitionCtor() ? "voice" : "text"));
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [interim, setInterim] = useState("");
  const [recording, setRecording] = useState(false);
  const [speaking, setSpeaking] = useState<Speaker>(null);
  const [blocked, setBlocked] = useState<{ url: string; speaker: Speaker; hooks?: PlaybackHooks } | null>(null);
  const [lastEval, setLastEval] = useState<Evaluation | null>(null);
  const [firstReply, setFirstReply] = useState<string | null>(null);

  const startSession = useStartSession();
  const submitTurn = useSubmitTurn();
  const speech = useGenerateSpeech();
  const updateTrace = useUpdateTrace();

  const sessionQ = useGetSession(sessionId ?? "", {
    query: { enabled: !!sessionId, queryKey: getGetSessionQueryKey(sessionId ?? ""), retry: false },
  });
  const session: GameSession | undefined = sessionQ.data;

  useEffect(() => {
    if (sessionQ.isError && sessionId) {
      localStorage.removeItem(SESSION_KEY);
      setSessionId(null);
      setExpired(true);
    }
  }, [sessionQ.isError, sessionId]);

  // ---------- audio ----------
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const playToken = useRef(0);

  const stopAudio = useCallback(() => {
    playToken.current++;
    const a = audioRef.current;
    if (a) {
      a.onplaying = null;
      a.onended = null;
      a.onerror = null;
      a.pause();
    }
    audioRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setSpeaking(null);
  }, []);

  useEffect(() => () => stopAudio(), [stopAudio]);

  const playUrl = useCallback(
    (url: string, speaker: Speaker, hooks?: PlaybackHooks) => {
      stopAudio();
      const token = playToken.current;
      const a = new Audio(url);
      audioRef.current = a;
      urlRef.current = url;
      setBlocked(null);
      a.onplaying = () => {
        if (token !== playToken.current) return;
        setSpeaking(speaker);
        hooks?.onPlaying?.();
      };
      a.onended = () => {
        if (token !== playToken.current) return;
        setSpeaking(null);
        hooks?.onEnded?.();
      };
      a.onerror = () => {
        if (token !== playToken.current) return;
        setSpeaking(null);
        hooks?.onFail?.();
      };
      a.play().catch(() => {
        if (token !== playToken.current) return;
        setSpeaking(null);
        urlRef.current = null; // keep url alive for manual replay
        setBlocked({ url, speaker, hooks });
        hooks?.onFail?.();
      });
    },
    [stopAudio],
  );

  const replayBlocked = () => {
    if (!blocked) return;
    playUrl(blocked.url, blocked.speaker, blocked.hooks);
  };

  // ---------- trace patching ----------
  const patched = useRef(new Set<string>());
  const patchFnRef = useRef(updateTrace.mutate);
  patchFnRef.current = updateTrace.mutate;
  const patch = useCallback(
    (turnId: string, data: { total_turn_ms?: number; timing_status: "playing" | "text_only" | "playback_failed" }) => {
      const key = `${turnId}:${data.timing_status}`;
      if (patched.current.has(key)) return;
      patched.current.add(key);
      patchFnRef.current(
        { turnId, data },
        {
          onSuccess: (t) =>
            qc.setQueryData<TurnTrace[]>(getGetTracesQueryKey(), (old) =>
              old ? old.map((o) => (o.turn_id === t.turn_id ? t : o)) : old,
            ),
          onError: () => {
            patched.current.delete(key);
            setNotice("The game response is saved, but the playback trace could not be updated.");
          },
        },
      );
    },
    [qc],
  );

  // ---------- inner whisper ----------
  const speechFnRef = useRef(speech.mutate);
  speechFnRef.current = speech.mutate;
  const whisper = useCallback(
    (text: string) => {
      if (!text) return;
      speechFnRef.current(
        { data: { text: text.slice(0, 500), voice: "inner" } },
        { onSuccess: (r) => playUrl(b64ToUrl(r.audio_base64, r.audio_mime), "inner") },
      );
    },
    [playUrl],
  );

  // ---------- begin ----------
  const begin = () => {
    if (startSession.isPending) return;
    setExpired(false);
    setLastEval(null);
    setFirstReply(null);
    stopAudio();
    startSession.mutate(undefined, {
      onSuccess: (s) => {
        qc.setQueryData(getGetSessionQueryKey(s.session_id), s);
        localStorage.setItem(SESSION_KEY, s.session_id);
        setSessionId(s.session_id);
        const opening = s.messages.find((m) => m.role === "assistant")?.content;
        if (audioOn && opening) {
          speechFnRef.current(
            { data: { text: opening.slice(0, 500), voice: "marcus" } },
            {
              onSuccess: (r) =>
                playUrl(b64ToUrl(r.audio_base64, r.audio_mime), "marcus", {
                  onEnded: () => whisperOn && whisper(s.inner_voice_whisper),
                }),
              onError: () => setNotice("Marcus's voice could not be generated. His words are on the page."),
            },
          );
        }
      },
    });
  };

  const replay = () => {
    localStorage.removeItem(SESSION_KEY);
    setSessionId(null);
    stopAudio();
    setBlocked(null);
    setLastEval(null);
    setFirstReply(null);
    setDraft("");
  };

  // ---------- submit ----------
  const pendingRef = useRef<Pending>(null);
  const submit = useCallback(
    (transcript: string, inputMode: "text" | "voice", sttMs: number, t0: number) => {
      const text = transcript.trim();
      if (!text || !sessionId || pendingRef.current) return;
      const turnId = crypto.randomUUID();
      pendingRef.current = { turnId, t0 };
      stopAudio();
      setBlocked(null);
      setNotice(null);
      submitTurn.mutate(
        {
          sessionId,
          data: { turn_id: turnId, transcript: text, input_mode: inputMode, stt_ms: Math.max(0, Math.min(120000, Math.round(sttMs))), audio_enabled: audioOn },
        },
        {
          onSuccess: (res) => {
            qc.setQueryData(getGetSessionQueryKey(sessionId), res.session);
            qc.setQueryData<TurnTrace[]>(getGetTracesQueryKey(), (old) => [...(old ?? []).filter((o) => o.turn_id !== res.trace.turn_id), res.trace]);
            setLastEval(res.evaluation);
            setFirstReply((f) => f ?? text);
            setDraft("");
            const id = res.trace.turn_id;
            if (audioOn && res.audio_base64) {
              playUrl(b64ToUrl(res.audio_base64, res.audio_mime ?? "audio/wav"), "marcus", {
                onPlaying: () => patch(id, { total_turn_ms: Math.round(performance.now() - t0), timing_status: "playing" }),
                onFail: () => patch(id, { timing_status: "playback_failed" }),
                onEnded: () => whisperOn && res.session.status === "playing" && whisper(res.session.inner_voice_whisper),
              });
            } else {
              patch(id, { timing_status: audioOn && res.audio_error ? "playback_failed" : "text_only" });
              if (audioOn && res.audio_error) setNotice("Marcus's voice was unavailable this turn. Reply shown as text.");
            }
          },
          onError: () => setNotice("That turn did not go through. Your words are still here, try again."),
          onSettled: () => {
            pendingRef.current = null;
          },
        },
      );
    },
    [sessionId, audioOn, whisperOn, submitTurn, qc, playUrl, patch, stopAudio, whisper],
  );
  const submitRef = useRef(submit);
  submitRef.current = submit;

  const sendText = () => {
    if (!draft.trim()) return;
    submit(draft, "text", 0, performance.now());
  };

  // ---------- voice ----------
  const recRef = useRef<SRInstance | null>(null);
  const finalRef = useRef("");
  const speechEndRef = useRef<number | null>(null);
  const finalAtRef = useRef<number | null>(null);

  const startRec = () => {
    if (recording || submitTurn.isPending || !sessionId) return;
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setMode("text");
      setNotice("This browser has no speech recognition. Typing works just as well.");
      return;
    }
    stopAudio();
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    finalRef.current = "";
    speechEndRef.current = null;
    finalAtRef.current = null;
    setInterim("");
    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          finalRef.current += r[0].transcript + " ";
          finalAtRef.current = performance.now();
        } else live += r[0].transcript;
      }
      setInterim((finalRef.current + live).trim());
    };
    rec.onspeechend = () => {
      speechEndRef.current = performance.now();
    };
    rec.onerror = (e) => {
      if (e.error === "aborted") return;
      setNotice(describeSpeechError(e.error));
      if (e.error !== "no-speech") setMode("text");
    };
    rec.onend = () => {
      setRecording(false);
      recRef.current = null;
      const text = finalRef.current.trim() || "";
      const end = speechEndRef.current ?? finalAtRef.current ?? performance.now();
      const finalAt = finalAtRef.current ?? performance.now();
      if (text) {
        setInterim("");
        submitRef.current(text, "voice", Math.max(0, finalAt - end), end);
      }
    };
    try {
      rec.start();
      recRef.current = rec;
      setRecording(true);
      setNotice(null);
    } catch {
      setMode("text");
      setNotice("Voice input could not start. Switched to typing.");
    }
  };
  const stopRec = () => {
    recRef.current?.stop();
  };

  // ---------- render ----------
  const busy = submitTurn.isPending;
  const finished = session && session.status !== "playing";
  const showIntro = !sessionId && !startSession.isPending;
  const loadingSession = (!!sessionId && sessionQ.isLoading) || startSession.isPending;
  const lastMarcus = session ? [...session.messages].reverse().find((m) => m.role === "assistant")?.content : undefined;

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden pb-24">
      {/* overhead fluorescent */}
      <div className="flicker pointer-events-none absolute left-1/2 top-0 h-px w-[60%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6 sm:px-8">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground" data-testid="text-brand">
          MyScript
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              if (audioOn) stopAudio();
              setAudioOn((a) => !a);
            }}
            className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] transition hover:bg-muted", audioOn ? "text-foreground" : "text-muted-foreground")}
            data-testid="button-toggle-audio"
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {audioOn ? "Voices on" : "Muted"}
          </button>
          <button
            onClick={() => setWhisperOn((w) => !w)}
            disabled={!audioOn}
            className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] transition hover:bg-muted disabled:opacity-40", whisperOn && audioOn ? "text-[hsl(300_30%_75%)]" : "text-muted-foreground")}
            data-testid="button-toggle-whisper"
          >
            <Feather className="h-3.5 w-3.5" />
            Whisper {whisperOn ? "on" : "off"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 sm:px-8">
        {showIntro && (
          <section className="rise pt-[12dvh]" data-testid="section-intro">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">Chapter 1</p>
            <h1 className="font-display mt-4 text-5xl font-light leading-[1.02] tracking-tight sm:text-7xl">
              The Friday <em className="text-primary">5 PM</em> Favor
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-foreground/75">
              The breakroom smells like burnt coffee and someone's leftover birthday cake. It is 4:52 on the Friday before a long weekend. Your bag is already on your shoulder.
            </p>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-foreground/75">
              Marcus leans in the doorway, laptop under his arm, smiling the way he smiles when he needs something.
            </p>
            {expired && (
              <p className="mt-6 font-mono text-[11px] text-primary" data-testid="text-expired">
                Your previous scene has faded from memory. Begin it again.
              </p>
            )}
            {startSession.isError && (
              <p className="mt-6 font-mono text-[11px] text-destructive" data-testid="text-start-error">
                The scene could not open. Try once more.
              </p>
            )}
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <button
                onClick={begin}
                className="group flex items-center gap-3 rounded-full bg-primary px-7 py-3.5 font-medium text-primary-foreground transition hover:translate-y-[-1px] active:translate-y-0"
                data-testid="button-begin"
              >
                <Play className="h-4 w-4 transition group-hover:translate-x-0.5" /> Step into the breakroom
              </button>
              <span className="font-mono text-[11px] text-muted-foreground">Five turns. Stay calm, clear, kind.</span>
            </div>
            <p className="mt-16 max-w-md font-mono text-[10px] leading-relaxed text-muted-foreground/80" data-testid="text-disclaimer">
              An educational practice space inspired by Transactional Analysis. Not therapy, and not a substitute for a licensed professional.
            </p>
          </section>
        )}

        {loadingSession && (
          <section className="space-y-6 pt-[14dvh]" data-testid="loading-session">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
            <p className="font-mono text-[11px] text-muted-foreground">The lights hum. Marcus turns toward you.</p>
          </section>
        )}

        {session && !loadingSession && !finished && (
          <section className="pt-8" data-testid="section-scene">
            <AutonomyMeter value={session.autonomy} turn={session.turn_count} />

            {/* Marcus */}
            <div className="mt-12">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 font-display text-lg italic text-primary">M</div>
                <div>
                  <p className="text-sm font-medium">Marcus</p>
                  <p className="font-mono text-[10px] text-muted-foreground">Colleague, laptop under one arm</p>
                </div>
                <Waveform active={speaking === "marcus" || busy} tone="marcus" className="ml-auto h-8" bars={16} />
              </div>
              <blockquote key={lastMarcus} className="rise font-display mt-6 text-2xl font-light leading-snug sm:text-[2rem]" data-testid="text-marcus-line">
                {busy ? <span className="text-muted-foreground italic">Marcus is listening...</span> : lastMarcus}
              </blockquote>
              {blocked && (
                <button onClick={replayBlocked} className="mt-4 flex items-center gap-2 rounded-full border border-primary/50 px-4 py-1.5 font-mono text-[11px] text-primary hover:bg-primary/10" data-testid="button-replay-audio">
                  <Play className="h-3 w-3" /> Your browser held the audio. Tap to hear him.
                </button>
              )}
            </div>

            {/* inner voice */}
            <div className="mt-10 border-l border-[hsl(300_22%_50%/0.5)] pl-5" data-testid="text-inner-whisper">
              <div className="flex items-center gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[hsl(300_25%_68%)]">Old script</p>
                <Waveform active={speaking === "inner"} tone="inner" className="h-4" bars={10} />
              </div>
              <p className="font-display mt-2 text-lg italic text-[hsl(300_20%_75%)]">{session.inner_voice_whisper}</p>
            </div>

            {lastEval && !busy && (
              <div className="rise mt-6 rounded-xl border border-border bg-card/60 p-4" data-testid="card-coaching">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className={cn(lastEval.detected_ego_state === "Grounded Adult" ? "text-accent" : "text-primary")} data-testid="text-ego-state">{lastEval.detected_ego_state}</span>
                  <span className="text-muted-foreground">{lastEval.autonomy_delta >= 0 ? "+" : ""}{lastEval.autonomy_delta} autonomy</span>
                  {lastEval.script_broken && <span className="text-accent">Script broken</span>}
                </div>
                <p className="mt-2 text-sm text-foreground/80" data-testid="text-coaching-tip">{lastEval.coaching_tip}</p>
              </div>
            )}

            {/* your reply */}
            <div className="mt-12">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">You</p>
                <div className="flex rounded-full border border-border p-0.5 font-mono text-[10px]">
                  <button onClick={() => setMode("voice")} disabled={!getRecognitionCtor()} className={cn("flex items-center gap-1 rounded-full px-3 py-1 transition disabled:opacity-40", mode === "voice" ? "bg-muted text-foreground" : "text-muted-foreground")} data-testid="button-mode-voice">
                    <Mic className="h-3 w-3" /> Talk
                  </button>
                  <button onClick={() => setMode("text")} className={cn("flex items-center gap-1 rounded-full px-3 py-1 transition", mode === "text" ? "bg-muted text-foreground" : "text-muted-foreground")} data-testid="button-mode-text">
                    <Keyboard className="h-3 w-3" /> Type
                  </button>
                </div>
              </div>

              {mode === "voice" ? (
                <div className="flex flex-col items-center gap-5 py-4">
                  <Waveform active={recording} tone="you" bars={28} />
                  <button
                    onPointerDown={(e) => {
                      e.preventDefault();
                      startRec();
                    }}
                    onPointerUp={stopRec}
                    onPointerLeave={() => recording && stopRec()}
                    onKeyDown={(e) => {
                      if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                        e.preventDefault();
                        startRec();
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === " " || e.key === "Enter") stopRec();
                    }}
                    disabled={busy}
                    className={cn("relative flex h-20 w-20 touch-none select-none items-center justify-center rounded-full border transition disabled:opacity-40", recording ? "scale-105 border-accent bg-accent text-accent-foreground" : "border-accent/50 text-accent hover:bg-accent/10")}
                    data-testid="button-push-to-talk"
                    aria-label="Hold to talk"
                  >
                    {recording && <span className="ptt-ring absolute inset-0 rounded-full border border-accent" />}
                    {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : <Mic className="h-6 w-6" />}
                  </button>
                  <p className="min-h-[1.5rem] max-w-lg text-center text-sm text-foreground/80" data-testid="text-interim">
                    {interim || <span className="font-mono text-[11px] text-muted-foreground">{busy ? "Sending..." : "Hold to speak. Release when you're done."}</span>}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendText();
                  }}
                  className="relative"
                >
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value.slice(0, 3000))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendText();
                      }
                    }}
                    rows={3}
                    disabled={busy}
                    placeholder="Say what you actually mean..."
                    className="w-full resize-none rounded-xl border border-input bg-card/50 p-4 pr-14 text-base leading-relaxed outline-none transition placeholder:text-muted-foreground/60 focus:border-accent/60 disabled:opacity-60"
                    data-testid="input-reply"
                  />
                  <button type="submit" disabled={busy || !draft.trim()} className="absolute bottom-4 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground transition disabled:opacity-30" data-testid="button-send">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </form>
              )}
              {notice && <p className="mt-3 font-mono text-[11px] text-primary" data-testid="text-notice">{notice}</p>}
            </div>
          </section>
        )}

        {session && !loadingSession && finished && (
          <section className="rise pt-[8dvh]" data-testid="section-ending">
            <p className={cn("font-mono text-[11px] uppercase tracking-[0.3em]", session.status === "won" ? "text-accent" : "text-primary")}>
              {session.status === "won" ? "Redecision moment" : "The weekend begins anyway"}
            </p>
            <h2 className="font-display mt-4 text-5xl font-light leading-tight sm:text-6xl" data-testid="text-ending-title">
              {session.status === "won" ? "Script rewritten." : "The old script held, this time."}
            </h2>
            <p className="mt-4 max-w-xl text-foreground/70">
              {session.status === "won"
                ? "You stayed warm and you stayed put. Marcus will figure out his slides."
                : "Five turns went by. Noticing the pull is the first rewrite. Try the scene again."}
            </p>
            {lastMarcus && <p className="font-display mt-6 max-w-xl text-lg italic text-foreground/60" data-testid="text-final-marcus">Marcus: {lastMarcus}</p>}

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[hsl(300_22%_40%/0.5)] bg-card/40 p-6" data-testid="card-old-script">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[hsl(300_25%_68%)]">Old script</p>
                <p className="font-display mt-3 text-xl italic text-foreground/60 line-through decoration-[hsl(300_22%_50%/0.6)]">{OLD_SCRIPT}</p>
                {firstReply && <p className="mt-4 text-xs text-muted-foreground">Your opening line: {firstReply}</p>}
              </div>
              <div className="rounded-xl border border-accent/40 bg-accent/5 p-6" data-testid="card-new-script">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Redecision</p>
                <p className="font-display mt-3 text-xl text-foreground">
                  {session.redecision ?? [...session.messages].reverse().find((m) => m.role === "user")?.content ?? "Not yet written."}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 font-mono text-[11px] text-muted-foreground">
              <span>Autonomy <span className="text-foreground" data-testid="text-final-autonomy">{session.autonomy}%</span></span>
              <span>Turns <span className="text-foreground">{session.turn_count}</span></span>
            </div>
            <button onClick={replay} className="mt-10 flex items-center gap-2 rounded-full border border-foreground/30 px-6 py-3 transition hover:bg-muted" data-testid="button-replay">
              <RotateCcw className="h-4 w-4" /> Replay the scene
            </button>
            <p className="mt-12 max-w-md font-mono text-[10px] text-muted-foreground/80">
              Educational practice, not therapy. If boundaries feel heavy in real life, a licensed professional can help.
            </p>
          </section>
        )}
      </main>

      <TelemetryDrawer sessionId={sessionId} sessionCost={session?.session_cost_usd ?? null} />
    </div>
  );
}
