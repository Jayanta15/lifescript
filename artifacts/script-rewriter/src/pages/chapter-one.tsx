import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListChapters,
  getListChaptersQueryKey,
  useStartSession,
  useGetSession,
  getGetSessionQueryKey,
  useSubmitTurn,
  useGenerateSpeech,
  useUpdateTrace,
  useGetChapterBenchmark,
  getGetChapterBenchmarkQueryKey,
  useSubscribeBenchmark,
  getGetTracesQueryKey,
  type ChapterSummary,
  type Evaluation,
  type GameSession,
  type TurnTrace,
} from "@workspace/api-client-react";
import {
  Mic,
  Square,
  Keyboard,
  Volume2,
  VolumeX,
  Send,
  RotateCcw,
  Play,
  Feather,
  Loader2,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  MessageSquareText,
  Sparkles,
  BarChart3,
  Mail,
  Check,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Waveform } from "@/components/game/waveform";
import { AutonomyMeter } from "@/components/game/autonomy-meter";
import { TelemetryDrawer } from "@/components/game/telemetry-drawer";
import { HowToPlayButton } from "@/components/game/how-to-play";
import { SESSION_KEY, b64ToUrl, describeSpeechError, getRecognitionCtor, type SRInstance } from "@/lib/speech";
import { markChapterCompleted } from "@/pages/library";
import { PROFILES, getSavedProfile, saveProfile, markTutorialDone, type UserProfile } from "@/lib/profiles";

type Speaker = "marcus" | "inner" | null;
type Pending = { turnId: string; t0: number } | null;
type PlaybackHooks = { onPlaying?: () => void; onFail?: () => void; onEnded?: () => void };

function storageKeyFor(chapterId: string) {
  return `${SESSION_KEY}:${chapterId}`;
}

export default function ChapterOne() {
  const [, params] = useRoute("/chapter/:chapterId");
  const [, navigate] = useLocation();
  const chapterId = params?.chapterId ?? "friday-favor";

  const qc = useQueryClient();
  const chaptersQ = useListChapters({
    query: { queryKey: getListChaptersQueryKey() },
  });
  const chapters = chaptersQ.data ?? [];
  const chapter: ChapterSummary | undefined = useMemo(
    () => chapters.find((c) => c.id === chapterId) ?? chapters[0],
    [chapters, chapterId],
  );
  const isTutorial = chapter?.track === "tutorial";
  const nextChapter: ChapterSummary | undefined = useMemo(() => {
    if (!chapter || chapter.track === "tutorial") return undefined;
    const sameTrack = chapters.filter((c) => c.track === chapter.track);
    const idx = sameTrack.findIndex((c) => c.id === chapter.id);
    return idx >= 0 ? sameTrack[idx + 1] : undefined;
  }, [chapters, chapter]);

  const [sessionId, setSessionId] = useState<string | null>(() => localStorage.getItem(storageKeyFor(chapterId)));
  const [expired, setExpired] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [whisperOn, setWhisperOn] = useState(false);
  const [mode, setMode] = useState<"voice" | "text">(() => (getRecognitionCtor() ? "voice" : "text"));
  const [notice, setNotice] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [interim, setInterim] = useState("");
  const [voiceDraft, setVoiceDraft] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showGuideHint, setShowGuideHint] = useState(true);
  const [recording, setRecording] = useState(false);
  const [speaking, setSpeaking] = useState<Speaker>(null);
  const [blocked, setBlocked] = useState<{ url: string; speaker: Speaker; hooks?: PlaybackHooks } | null>(null);
  const [lastEval, setLastEval] = useState<Evaluation | null>(null);
  const [firstReply, setFirstReply] = useState<string | null>(null);
  const [optInEmail, setOptInEmail] = useState("");
  const [optInMessage, setOptInMessage] = useState<string | null>(null);
  const [optInError, setOptInError] = useState<string | null>(null);

  const startSession = useStartSession();
  const submitTurn = useSubmitTurn();
  const speech = useGenerateSpeech();
  const updateTrace = useUpdateTrace();
  const subscribeBenchmark = useSubscribeBenchmark();

  const sessionQ = useGetSession(sessionId ?? "", {
    query: { enabled: !!sessionId, queryKey: getGetSessionQueryKey(sessionId ?? ""), retry: false },
  });
  const session: GameSession | undefined = sessionQ.data;
  const benchmarkQ = useGetChapterBenchmark(chapter?.id ?? chapterId, {
    query: {
      enabled: !!session && session.status !== "playing" && !!chapter,
      queryKey: getGetChapterBenchmarkQueryKey(chapter?.id ?? chapterId),
    },
  });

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

  // Reset local state when switching chapters
  useEffect(() => {
    stopAudio();
    setSessionId(localStorage.getItem(storageKeyFor(chapterId)));
    setExpired(false);
    setNotice(null);
    setDraft("");
    setInterim("");
    setVoiceDraft(null);
    setShowTranscript(false);
    setBlocked(null);
    setLastEval(null);
    setFirstReply(null);
  }, [chapterId, stopAudio]);

  useEffect(() => {
    if (sessionQ.isError && sessionId) {
      localStorage.removeItem(storageKeyFor(chapterId));
      setSessionId(null);
      setExpired(true);
    }
  }, [sessionQ.isError, sessionId, chapterId]);

  useEffect(() => {
    if (session?.status === "won" && chapter) {
      markChapterCompleted(chapter.id);
    }
    if (session && session.status !== "playing" && chapter?.track === "tutorial") {
      markTutorialDone();
    }
  }, [session, chapter]);

  const chooseProfileAfterTutorial = (profile: UserProfile) => {
    markTutorialDone();
    saveProfile(profile);
    navigate("/");
  };

  const handleBenchmarkSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = optInEmail.trim();
    if (!cleaned || !chapter) return;
    setOptInError(null);
    const targetProfile = chapter.track === "tutorial" ? (getSavedProfile() ?? "tutorial") : chapter.track;
    subscribeBenchmark.mutate(
      { data: { email: cleaned, profile: targetProfile, chapter_id: chapter.id } },
      {
        onSuccess: (res) => {
          setOptInMessage(res.message);
          setOptInEmail("");
        },
        onError: () => {
          setOptInError("Please enter a valid email address and try again.");
        },
      },
    );
  };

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
        { data: { text: text.slice(0, 500), voice: "inner", chapter_id: chapterId } },
        { onSuccess: (r) => playUrl(b64ToUrl(r.audio_base64, r.audio_mime), "inner") },
      );
    },
    [playUrl, chapterId],
  );

  // ---------- begin ----------
  const begin = () => {
    if (startSession.isPending || !chapter) return;
    setExpired(false);
    setLastEval(null);
    setFirstReply(null);
    stopAudio();
    startSession.mutate(
      { data: { chapter_id: chapter.id, profile: chapter.track === "tutorial" ? (getSavedProfile() ?? "tutorial") : chapter.track } },
      {
        onSuccess: (s) => {
          qc.setQueryData(getGetSessionQueryKey(s.session_id), s);
          localStorage.setItem(storageKeyFor(chapter.id), s.session_id);
          setSessionId(s.session_id);
          const opening = s.messages.find((m) => m.role === "assistant")?.content;
          if (audioOn && opening) {
            speechFnRef.current(
              { data: { text: opening.slice(0, 500), voice: "npc", chapter_id: chapter.id } },
              {
                onSuccess: (r) =>
                  playUrl(b64ToUrl(r.audio_base64, r.audio_mime), "marcus", {
                    onEnded: () => whisperOn && whisper(s.inner_voice_whisper),
                  }),
                onError: () => setNotice(`${chapter.npc_name}'s voice could not be generated. Their words are on the page.`),
              },
            );
          }
        },
      },
    );
  };

  const replay = () => {
    localStorage.removeItem(storageKeyFor(chapterId));
    setSessionId(null);
    stopAudio();
    setBlocked(null);
    setLastEval(null);
    setFirstReply(null);
    setDraft("");
    setVoiceDraft(null);
    setShowTranscript(false);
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
          data: {
            turn_id: turnId,
            transcript: text,
            input_mode: inputMode,
            stt_ms: Math.max(0, Math.min(120000, Math.round(sttMs))),
            audio_enabled: audioOn,
          },
        },
        {
          onSuccess: (res) => {
            qc.setQueryData(getGetSessionQueryKey(sessionId), res.session);
            qc.setQueryData<TurnTrace[]>(getGetTracesQueryKey(), (old) => [
              ...(old ?? []).filter((o) => o.turn_id !== res.trace.turn_id),
              res.trace,
            ]);
            setLastEval(res.evaluation);
            setFirstReply((f) => f ?? text);
            setDraft("");
            setVoiceDraft(null);
            const id = res.trace.turn_id;
            if (audioOn && res.audio_base64) {
              playUrl(b64ToUrl(res.audio_base64, res.audio_mime ?? "audio/wav"), "marcus", {
                onPlaying: () => patch(id, { total_turn_ms: Math.round(performance.now() - t0), timing_status: "playing" }),
                onFail: () => patch(id, { timing_status: "playback_failed" }),
                onEnded: () => whisperOn && res.session.status === "playing" && whisper(res.session.inner_voice_whisper),
              });
            } else {
              patch(id, { timing_status: audioOn && res.audio_error ? "playback_failed" : "text_only" });
              if (audioOn && res.audio_error) {
                setNotice(`${chapter?.npc_name ?? "The character"}'s voice was unavailable this turn. Reply shown as text.`);
              }
            }
          },
          onError: () => setNotice("That turn did not go through. Your words are still here, try again."),
          onSettled: () => {
            pendingRef.current = null;
          },
        },
      );
    },
    [sessionId, audioOn, whisperOn, submitTurn, qc, playUrl, patch, stopAudio, whisper, chapter?.npc_name],
  );
  const submitRef = useRef(submit);
  submitRef.current = submit;

  const sendText = () => {
    if (!draft.trim()) return;
    submit(draft, "text", 0, performance.now());
  };

  // ---------- speech recognition (click-to-record + review) ----------
  const recRef = useRef<SRInstance | null>(null);
  const finalRef = useRef("");
  const liveRef = useRef("");
  const speechEndRef = useRef<number | null>(null);
  const finalAtRef = useRef<number | null>(null);
  const voiceSttMsRef = useRef(0);

  const sendVoiceDraft = () => {
    if (!voiceDraft?.trim()) return;
    submit(voiceDraft, "voice", voiceSttMsRef.current, performance.now());
  };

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
    liveRef.current = "";
    speechEndRef.current = null;
    finalAtRef.current = null;
    setVoiceDraft(null);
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
      liveRef.current = (finalRef.current + live).trim();
      setInterim(liveRef.current);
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
      const text = (finalRef.current.trim() || liveRef.current.trim());
      const end = speechEndRef.current ?? finalAtRef.current ?? performance.now();
      const finalAt = finalAtRef.current ?? performance.now();
      voiceSttMsRef.current = Math.max(0, finalAt - end);
      setInterim("");
      if (text) {
        setVoiceDraft(text);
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
  const loadingSession = (!!sessionId && sessionQ.isLoading) || startSession.isPending || chaptersQ.isLoading;
  const lastNpcLine = session ? [...session.messages].reverse().find((m) => m.role === "assistant")?.content : undefined;
  const npcName = chapter?.npc_name ?? "Victor";
  const turningPoint = useMemo(() => {
    const history = session?.turn_history ?? [];
    if (!history.length) return null;
    const broken = history.filter((t) => t.script_broken);
    if (broken.length > 0) {
      const best = broken.reduce((a, b) => (b.autonomy_delta >= a.autonomy_delta ? b : a));
      return { turn: best.turn_number, kind: "breakthrough" as const };
    }
    const worst = history.reduce((a, b) => (b.autonomy_delta < a.autonomy_delta ? b : a));
    return { turn: worst.turn_number, kind: "hooked" as const };
  }, [session?.turn_history]);

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden pb-24">
      <div className="flicker pointer-events-none absolute left-1/2 top-0 h-px w-[60%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6 sm:px-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="font-display text-2xl font-normal tracking-tight text-foreground/95 transition hover:text-primary sm:text-3xl"
            data-testid="text-brand"
          >
            Life Script
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 rounded-full border border-border/80 px-2.5 py-1 font-mono text-[10px] text-muted-foreground transition hover:text-foreground"
            data-testid="link-all-chapters"
          >
            <ArrowLeft className="h-3 w-3" /> Chapters
          </Link>
        </div>
        <div className="flex items-center gap-1.5">
          <HowToPlayButton />
          <button
            onClick={() => {
              if (audioOn) stopAudio();
              setAudioOn((a) => !a);
            }}
            title="Play or mute the other character's spoken voice"
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] transition hover:bg-muted",
              audioOn ? "text-foreground" : "text-muted-foreground",
            )}
            data-testid="button-toggle-audio"
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {audioOn ? "Voices on" : "Muted"}
          </button>
          <button
            onClick={() => setWhisperOn((w) => !w)}
            disabled={!audioOn}
            title="Also read the italic Old script inner thought out loud after the character speaks"
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] transition hover:bg-muted disabled:opacity-40",
              whisperOn && audioOn ? "text-[hsl(300_30%_75%)]" : "text-muted-foreground",
            )}
            data-testid="button-toggle-whisper"
          >
            <Feather className="h-3.5 w-3.5" />
            Whisper {whisperOn ? "on" : "off"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 sm:px-8">
        {showIntro && chapter && (
          <section className="rise pt-[8dvh]" data-testid="section-intro">
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em]">
              <span className="text-primary">
                {isTutorial ? "Guided Tutorial" : `Room ${String(chapter.number).padStart(2, "0")}`}
              </span>
              <span className="text-muted-foreground">/ {chapter.category}</span>
            </div>
            <h1 className="font-display mt-4 text-5xl font-light leading-[1.04] tracking-tight sm:text-7xl">
              {chapter.title}
            </h1>
            {chapter.intro_paragraphs.map((para, i) => (
              <p key={i} className={cn("max-w-xl text-lg leading-relaxed text-foreground/75", i === 0 ? "mt-8" : "mt-4")}>
                {para}
              </p>
            ))}
            {isTutorial && (
              <div
                className="mt-8 max-w-xl rounded-2xl border border-primary/35 bg-primary/5 p-5"
                data-testid="box-tutorial-intro-steps"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                  How this walkthrough works
                </p>
                <ol className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/80">
                  <li>
                    <span className="mr-2 font-mono text-[11px] text-primary">01</span>
                    Listen to Marcus and notice the italic <span className="text-foreground">Old script</span> thought pulling you to cave.
                  </li>
                  <li>
                    <span className="mr-2 font-mono text-[11px] text-primary">02</span>
                    Click the mic to speak and review your text before sending, or switch to <span className="text-foreground">Type</span>.
                  </li>
                  <li>
                    <span className="mr-2 font-mono text-[11px] text-primary">03</span>
                    Hold a calm boundary across pushback to reach 80+ Autonomy, then pick your leadership profile.
                  </li>
                </ol>
              </div>
            )}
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
                <Play className="h-4 w-4 transition group-hover:translate-x-0.5" /> {chapter.cta_label}
              </button>
              <span className="font-mono text-[11px] text-muted-foreground">Five turns. Stay calm, clear, grounded.</span>
            </div>
            <p className="mt-16 max-w-md font-mono text-[10px] leading-relaxed text-muted-foreground/80" data-testid="text-disclaimer">
              Educational practice inspired by Transactional Analysis and decision science. Concepts unlock after you finish the scene. Not therapy.
            </p>
          </section>
        )}

        {loadingSession && (
          <section className="space-y-6 pt-[14dvh]" data-testid="loading-session">
            <div className="h-3 w-24 animate-pulse rounded bg-muted" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded-xl bg-muted" />
            <p className="font-mono text-[11px] text-muted-foreground">The room settles. {npcName} looks toward you.</p>
          </section>
        )}

        {session && !loadingSession && !finished && chapter && (
          <section className="pt-8" data-testid="section-scene">
            <AutonomyMeter value={session.autonomy} turn={session.turn_count} />

            {isTutorial && showGuideHint && (
              <div
                className="rise mt-5 flex items-start justify-between gap-4 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3.5"
                data-testid="banner-tutorial-step"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
                    {session.turn_count === 0
                      ? "Tutorial / Step 1 of 3: Spot the hook and reply"
                      : session.turn_count === 1
                        ? "Tutorial / Step 2 of 3: Hold through pushback"
                        : "Tutorial / Step 3 of 3: Reach 80+ Autonomy"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground/85">
                    {session.turn_count === 0
                      ? "Notice the Old script thought below Marcus's line. Click the mic to record (you can review before sending) or switch to Type, and decline calmly without over-apologizing or snapping."
                      : session.turn_count === 1
                        ? "Characters push back on early turns instead of folding right away. Check your feedback card below and hold your calm, clear boundary again."
                        : "Keep holding a grounded stance. Reaching 80+ Autonomy on Turn 3 or later rewrites the script, unlocks your game tape, and lets you choose your profile."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideHint(false)}
                  className="rounded-full p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  aria-label="Dismiss tutorial hint"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* NPC */}
            <div className="mt-12">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-primary/40 font-display text-lg italic text-primary">
                  {chapter.npc_initial}
                </div>
                <div>
                  <p className="text-sm font-medium">{chapter.npc_name}</p>
                  <p className="font-mono text-[10px] text-muted-foreground">{chapter.npc_role}</p>
                </div>
                <Waveform active={speaking === "marcus" || busy} tone="marcus" className="ml-auto h-8" bars={16} />
              </div>
              <blockquote key={lastNpcLine} className="rise font-display mt-6 text-2xl font-light leading-snug sm:text-[2rem]" data-testid="text-marcus-line">
                {busy ? <span className="text-muted-foreground italic">{chapter.npc_name} is listening...</span> : lastNpcLine}
              </blockquote>
              {blocked && (
                <button
                  onClick={replayBlocked}
                  className="mt-4 flex items-center gap-2 rounded-full border border-primary/50 px-4 py-1.5 font-mono text-[11px] text-primary hover:bg-primary/10"
                  data-testid="button-replay-audio"
                >
                  <Play className="h-3 w-3" /> Your browser held the audio. Tap to hear {chapter.npc_name}.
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
                  <span className={cn(lastEval.detected_ego_state === "Grounded Adult" ? "text-accent" : "text-primary")} data-testid="text-ego-state">
                    {lastEval.detected_ego_state}
                  </span>
                  <span className="text-muted-foreground">
                    {lastEval.autonomy_delta >= 0 ? "+" : ""}
                    {lastEval.autonomy_delta} autonomy
                  </span>
                  {lastEval.script_broken && <span className="text-accent">Script broken</span>}
                </div>
                <p className="mt-2 text-sm text-foreground/85" data-testid="text-coaching-tip">
                  {lastEval.coaching_tip}
                </p>
                {lastEval.decision_insight && (
                  <p className="mt-2 border-t border-border/60 pt-2 text-xs text-muted-foreground" data-testid="text-decision-insight">
                    {lastEval.decision_insight}
                  </p>
                )}
              </div>
            )}

            {/* Collapsible live conversation log */}
            {session.messages.length > 1 && (
              <div className="mt-6" data-testid="section-live-transcript">
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-foreground"
                  data-testid="button-toggle-transcript"
                  aria-expanded={showTranscript}
                >
                  <MessageSquareText className="h-3.5 w-3.5" />
                  Conversation log ({session.messages.length} lines)
                  <ChevronDown className={cn("h-3 w-3 transition-transform", showTranscript && "rotate-180")} />
                </button>
                {showTranscript && (
                  <div className="mt-3 max-h-64 space-y-3 overflow-y-auto rounded-xl border border-border/80 bg-card/40 p-4" data-testid="list-live-transcript">
                    {session.messages.map((m, idx) => (
                      <div key={idx} className="text-sm leading-relaxed">
                        <span
                          className={cn(
                            "mr-2 font-mono text-[10px] uppercase tracking-[0.2em]",
                            m.role === "user" ? "text-accent" : "text-primary",
                          )}
                        >
                          {m.role === "user" ? "You" : chapter.npc_name}
                        </span>
                        <span className="text-foreground/85">{m.content}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* your reply */}
            <div className="mt-10">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">You</p>
                <div className="flex rounded-full border border-border p-0.5 font-mono text-[10px]">
                  <button
                    onClick={() => setMode("voice")}
                    disabled={!getRecognitionCtor()}
                    className={cn(
                      "flex items-center gap-1 rounded-full px-3 py-1 transition disabled:opacity-40",
                      mode === "voice" ? "bg-muted text-foreground" : "text-muted-foreground",
                    )}
                    data-testid="button-mode-voice"
                  >
                    <Mic className="h-3 w-3" /> Talk
                  </button>
                  <button
                    onClick={() => setMode("text")}
                    className={cn(
                      "flex items-center gap-1 rounded-full px-3 py-1 transition",
                      mode === "text" ? "bg-muted text-foreground" : "text-muted-foreground",
                    )}
                    data-testid="button-mode-text"
                  >
                    <Keyboard className="h-3 w-3" /> Type
                  </button>
                </div>
              </div>

              {mode === "voice" ? (
                voiceDraft !== null && !recording ? (
                  <div className="rounded-xl border border-accent/40 bg-card/55 p-4" data-testid="box-voice-review">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                        Review before sending
                      </p>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Fix any misheard terms or send as is
                      </span>
                    </div>
                    <textarea
                      value={voiceDraft}
                      onChange={(e) => setVoiceDraft(e.target.value.slice(0, 3000))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          sendVoiceDraft();
                        }
                      }}
                      rows={3}
                      disabled={busy}
                      className="w-full resize-none rounded-lg border border-input bg-background/50 p-3 text-base leading-relaxed outline-none transition focus:border-accent/60 disabled:opacity-60"
                      data-testid="input-voice-review"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setVoiceDraft(null);
                          startRec();
                        }}
                        disabled={busy}
                        className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 font-mono text-[11px] text-muted-foreground transition hover:text-foreground disabled:opacity-40"
                        data-testid="button-rerecord"
                      >
                        <Mic className="h-3.5 w-3.5" /> Re-record
                      </button>
                      <button
                        type="button"
                        onClick={sendVoiceDraft}
                        disabled={busy || !voiceDraft.trim()}
                        className="flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-xs font-medium text-accent-foreground transition hover:opacity-90 disabled:opacity-30"
                        data-testid="button-send-voice"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                        Send reply
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-5 py-4">
                    <Waveform active={recording} tone="you" bars={28} />
                    <button
                      type="button"
                      onClick={() => (recording ? stopRec() : startRec())}
                      disabled={busy}
                      className={cn(
                        "relative flex h-20 w-20 touch-none select-none items-center justify-center rounded-full border transition disabled:opacity-40",
                        recording ? "scale-105 border-accent bg-accent text-accent-foreground" : "border-accent/50 text-accent hover:bg-accent/10",
                      )}
                      data-testid="button-push-to-talk"
                      aria-label={recording ? "Stop recording" : "Start recording"}
                    >
                      {recording && <span className="ptt-ring absolute inset-0 rounded-full border border-accent" />}
                      {busy ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : recording ? (
                        <Square className="h-5 w-5 fill-current" />
                      ) : (
                        <Mic className="h-6 w-6" />
                      )}
                    </button>
                    <p className="min-h-[1.5rem] max-w-lg text-center text-sm text-foreground/80" data-testid="text-interim">
                      {interim || (
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {busy
                            ? "Sending..."
                            : recording
                              ? "Listening... click again to stop and review."
                              : "Click to start speaking. You can review before sending."}
                        </span>
                      )}
                    </p>
                  </div>
                )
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
                  <button
                    type="submit"
                    disabled={busy || !draft.trim()}
                    className="absolute bottom-4 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground transition disabled:opacity-30"
                    data-testid="button-send"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </form>
              )}
              {notice && (
                <p className="mt-3 font-mono text-[11px] text-primary" data-testid="text-notice">
                  {notice}
                </p>
              )}
            </div>
          </section>
        )}

        {session && !loadingSession && finished && chapter && (
          <section className="rise pt-[6dvh]" data-testid="section-ending">
            <p className={cn("font-mono text-[11px] uppercase tracking-[0.3em]", session.status === "won" ? "text-accent" : "text-primary")}>
              {session.status === "won" ? "Redecision moment" : "Scene complete"}
            </p>
            <h2 className="font-display mt-4 text-5xl font-light leading-tight sm:text-6xl" data-testid="text-ending-title">
              {session.status === "won" ? "Script rewritten." : "The old script held, this time."}
            </h2>
            <p className="mt-4 max-w-xl text-foreground/75">
              {session.status === "won" ? chapter.win_summary : chapter.loss_summary}
            </p>
            {lastNpcLine && (
              <p className="font-display mt-6 max-w-xl text-lg italic text-foreground/65" data-testid="text-final-marcus">
                {chapter.npc_name}: {lastNpcLine}
              </p>
            )}

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[hsl(300_22%_40%/0.5)] bg-card/40 p-6" data-testid="card-old-script">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[hsl(300_25%_68%)]">Old script</p>
                <p className="font-display mt-3 text-xl italic text-foreground/60 line-through decoration-[hsl(300_22%_50%/0.6)]">
                  {chapter.old_script}
                </p>
                {firstReply && <p className="mt-4 text-xs text-muted-foreground">Your opening line: {firstReply}</p>}
              </div>
              <div className="rounded-xl border border-accent/40 bg-accent/5 p-6" data-testid="card-new-script">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">Redecision</p>
                <p className="font-display mt-3 text-xl text-foreground">
                  {session.redecision ?? [...session.messages].reverse().find((m) => m.role === "user")?.content ?? "Not yet written."}
                </p>
              </div>
            </div>

            {/* Post-tutorial profile selector */}
            {isTutorial && (
              <div
                className="mt-12 rounded-2xl border border-primary/45 bg-gradient-to-br from-primary/10 via-card/65 to-card/45 p-6 sm:p-8"
                data-testid="section-post-tutorial-profile"
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
                  Tutorial complete / What's next
                </p>
                <h3 className="font-display mt-3 text-3xl font-light tracking-tight">
                  Choose your profile
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/75">
                  Now that you know how the room, Autonomy meter, and game tape work, pick the world you operate in to unlock five tailored high-stakes scenarios.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {PROFILES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => chooseProfileAfterTutorial(p.id)}
                      className="group flex flex-col justify-between rounded-xl border border-border bg-background/50 p-4 text-left transition hover:border-primary/55 hover:bg-background/80"
                      data-testid={`button-post-tutorial-profile-${p.id}`}
                    >
                      <div>
                        <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-primary">
                          {p.audience}
                        </p>
                        <p className="font-display mt-2 text-lg font-light text-foreground transition group-hover:text-primary">
                          {p.label}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {p.description}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/80 transition group-hover:translate-x-0.5 group-hover:text-primary">
                        Enter track <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Personalized Game Tape */}
            {session.turn_history && session.turn_history.length > 0 && (
              <div className="mt-12 border-t border-border/70 pt-10" data-testid="section-game-tape">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-accent">Your game tape</p>
                <h3 className="font-display mt-3 text-3xl font-light tracking-tight">
                  Turn-by-turn breakdown
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  How each of your actual replies shifted the room, where the turning point happened, and how a sharper phrasing could land.
                </p>

                <div className="mt-6 space-y-4">
                  {session.turn_history.map((turn) => {
                    const isTurning = turningPoint?.turn === turn.turn_number;
                    const isBreakthrough = isTurning && turningPoint?.kind === "breakthrough";
                    const isHooked = isTurning && turningPoint?.kind === "hooked";
                    return (
                      <div
                        key={turn.turn_number}
                        className={cn(
                          "rounded-2xl border p-5",
                          isBreakthrough
                            ? "border-accent/55 bg-accent/5"
                            : isHooked
                              ? "border-primary/50 bg-primary/5"
                              : "border-border bg-card/45",
                        )}
                        data-testid={`card-tape-turn-${turn.turn_number}`}
                      >
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                          <span className="text-foreground/80">Turn {turn.turn_number}</span>
                          <span className={cn(turn.detected_ego_state === "Grounded Adult" ? "text-accent" : "text-primary")}>
                            {turn.detected_ego_state}
                          </span>
                          <span className="text-muted-foreground">
                            {turn.autonomy_delta >= 0 ? "+" : ""}
                            {turn.autonomy_delta} ({turn.autonomy_after}%)
                          </span>
                          {isBreakthrough && (
                            <span className="ml-auto rounded-full bg-accent/15 px-2.5 py-0.5 text-accent">
                              Turning point
                            </span>
                          )}
                          {isHooked && (
                            <span className="ml-auto rounded-full bg-primary/15 px-2.5 py-0.5 text-primary">
                              Hooked here
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-foreground">
                          <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">You</span>
                          "{turn.player_line}"
                        </p>

                        <p className="mt-3 text-xs leading-relaxed text-foreground/80">{turn.coaching_tip}</p>
                        {turn.decision_insight && (
                          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{turn.decision_insight}</p>
                        )}

                        {turn.pro_phrasing && (
                          <div className="mt-4 rounded-xl border border-border/80 bg-background/40 p-3.5" data-testid={`text-pro-phrasing-${turn.turn_number}`}>
                            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                              <Sparkles className="h-3 w-3" /> Pro-level phrasing
                            </p>
                            <p className="font-display mt-1.5 text-base italic text-foreground/90">
                              "{turn.pro_phrasing}"
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Post-play Concept Reveal */}
            <div className="mt-12 border-t border-border/70 pt-10" data-testid="section-concept-debrief">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">Behind the scene</p>
              <h3 className="font-display mt-3 text-3xl font-light tracking-tight">
                What you just navigated
              </h3>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card/50 p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[hsl(300_25%_68%)]">
                    Transactional Analysis
                  </p>
                  <p className="font-display mt-2 text-xl text-foreground">{chapter.berne_game}</p>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Counter-Injunction (Driver)</dt>
                      <dd className="mt-0.5 text-foreground/90">{chapter.driver}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Injunction</dt>
                      <dd className="mt-0.5 text-foreground/90">{chapter.injunction}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Program</dt>
                      <dd className="mt-0.5 text-foreground/80 leading-relaxed">{chapter.program}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-border bg-card/50 p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                    Decision Lens & Game Theory
                  </p>
                  <p className="font-display mt-2 text-xl text-foreground">{chapter.decision_lens_title}</p>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Skill vs. Luck</p>
                      <p className="mt-0.5 text-foreground/85">{chapter.decision_lens_summary}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Incentive Trap</p>
                      <p className="mt-0.5 text-foreground/85">{chapter.game_theory_hook}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Peer Benchmarks & Optional Report Opt-In */}
            <div className="mt-12 border-t border-border/70 pt-10" data-testid="section-peer-benchmarks">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">
                  <BarChart3 className="h-3.5 w-3.5" /> Peer benchmarks
                </p>
                <Link
                  href="/insights"
                  className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition hover:text-primary"
                >
                  Open full dashboard →
                </Link>
              </div>

              {benchmarkQ.data?.enough_data ? (
                <div className="mt-4 grid gap-3 sm:grid-cols-3" data-testid="grid-peer-benchmarks">
                  <div className="rounded-xl border border-border bg-card/45 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      Rewrite rate
                    </p>
                    <p className="font-display mt-1 text-3xl font-light text-accent">
                      {benchmarkQ.data.rewrite_rate}%
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      across {benchmarkQ.data.completed_sessions} plays
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card/45 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      Most common trap
                    </p>
                    <p className="font-display mt-1 text-xl font-light text-primary">
                      {benchmarkQ.data.most_common_trap ?? "None"}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      Avg final Autonomy: {benchmarkQ.data.avg_final_autonomy}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card/45 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      Pressure habits
                    </p>
                    <p className="font-display mt-1 text-xl font-light text-foreground">
                      {benchmarkQ.data.avg_apologies_per_turn} apol / {benchmarkQ.data.avg_fillers_per_turn} hedge
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      average per turn
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-border/80 bg-card/35 p-4 text-xs text-muted-foreground" data-testid="text-benchmarks-collecting">
                  Collecting early peer benchmarks for this room ({benchmarkQ.data?.completed_sessions ?? 0} of 5 completed plays needed before showing aggregate numbers).
                </div>
              )}

              {/* Optional post-play email opt-in */}
              <div className="mt-4 rounded-2xl border border-border/80 bg-card/45 p-5" data-testid="card-benchmark-optin">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div className="w-full">
                    <p className="text-sm font-medium text-foreground">
                      Want the benchmark report when more peers finish?
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Optional. Leave your email and we will share how other{" "}
                      {chapter.track === "markets"
                        ? "traders and investors"
                        : chapter.track === "corporate"
                          ? "corporate leaders and consultants"
                          : chapter.track === "founders"
                            ? "founders and VCs"
                            : "decision makers"}{" "}
                      scored. Stored separately from your gameplay.
                    </p>

                    {optInMessage ? (
                      <p className="mt-3 flex items-center gap-2 font-mono text-[11px] text-accent" data-testid="text-optin-success">
                        <Check className="h-3.5 w-3.5" /> {optInMessage}
                      </p>
                    ) : (
                      <form onSubmit={handleBenchmarkSubscribe} className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="email"
                          required
                          value={optInEmail}
                          onChange={(e) => setOptInEmail(e.target.value)}
                          placeholder="you@firm.com (optional)"
                          className="w-full flex-1 rounded-full border border-input bg-background/50 px-4 py-2 text-xs text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary/60"
                          data-testid="input-optin-email"
                        />
                        <button
                          type="submit"
                          disabled={subscribeBenchmark.isPending || !optInEmail.trim()}
                          className="rounded-full bg-primary px-5 py-2 font-mono text-[11px] font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-40"
                          data-testid="button-optin-submit"
                        >
                          {subscribeBenchmark.isPending ? "Saving..." : "Send me results"}
                        </button>
                      </form>
                    )}
                    {optInError && (
                      <p className="mt-2 font-mono text-[11px] text-destructive">{optInError}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 font-mono text-[11px] text-muted-foreground">
              <span>
                Autonomy{" "}
                <span className="text-foreground" data-testid="text-final-autonomy">
                  {session.autonomy}%
                </span>
              </span>
              <span>
                Turns <span className="text-foreground">{session.turn_count}</span>
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                onClick={replay}
                className="flex items-center gap-2 rounded-full border border-foreground/30 px-6 py-3 text-sm transition hover:bg-muted"
                data-testid="button-replay"
              >
                <RotateCcw className="h-4 w-4" /> Replay scene
              </button>
              {nextChapter && (
                <Link
                  href={`/chapter/${nextChapter.id}`}
                  className="flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:translate-y-[-1px]"
                  data-testid="link-next-chapter"
                >
                  Next: {nextChapter.title} <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                href="/"
                className="rounded-full px-4 py-3 font-mono text-xs text-muted-foreground transition hover:text-foreground"
              >
                All chapters
              </Link>
            </div>

            <p className="mt-12 max-w-md font-mono text-[10px] text-muted-foreground/80">
              Educational practice, not therapy. If these patterns feel heavy in real life, a licensed professional can help.
            </p>
          </section>
        )}
      </main>

      <TelemetryDrawer sessionId={sessionId} sessionCost={session?.session_cost_usd ?? null} />
    </div>
  );
}
