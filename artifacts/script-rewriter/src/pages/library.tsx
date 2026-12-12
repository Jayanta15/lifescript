import { useMemo, useState } from "react";
import { Link } from "wouter";
import { useListChapters, getListChaptersQueryKey } from "@workspace/api-client-react";
import { ArrowRight, BarChart3, CheckCircle2, Play, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { TelemetryDrawer } from "@/components/game/telemetry-drawer";
import { HowToPlayButton } from "@/components/game/how-to-play";
import {
  PROFILES,
  getSavedProfile,
  saveProfile,
  isTutorialDone,
  type UserProfile,
} from "@/lib/profiles";

export const COMPLETED_KEY = "life-script:completed";

export function getCompletedChapters(): string[] {
  try {
    const raw = localStorage.getItem(COMPLETED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function markChapterCompleted(chapterId: string) {
  try {
    const existing = getCompletedChapters();
    if (!existing.includes(chapterId)) {
      localStorage.setItem(COMPLETED_KEY, JSON.stringify([...existing, chapterId]));
    }
  } catch {
    // ignore storage errors
  }
}

export default function Library() {
  const chaptersQ = useListChapters({
    query: { queryKey: getListChaptersQueryKey() },
  });
  const completed = useMemo(() => new Set(getCompletedChapters()), []);
  const tutorialDone = useMemo(() => isTutorialDone() || completed.has("friday-favor"), [completed]);
  const [profile, setProfile] = useState<UserProfile | null>(() => getSavedProfile());

  const chapters = chaptersQ.data ?? [];
  const tutorialChapter = useMemo(() => chapters.find((c) => c.track === "tutorial"), [chapters]);
  const activeProfileDef = useMemo(() => PROFILES.find((p) => p.id === profile) ?? null, [profile]);
  const trackChapters = useMemo(
    () => (profile ? chapters.filter((c) => c.track === profile) : []),
    [chapters, profile],
  );
  const trackCompletedCount = useMemo(
    () => trackChapters.filter((c) => completed.has(c.id)).length,
    [trackChapters, completed],
  );

  const selectProfile = (next: UserProfile) => {
    saveProfile(next);
    setProfile(next);
  };

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden pb-24">
      <div className="flicker pointer-events-none absolute left-1/2 top-0 h-px w-[60%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 pt-6 sm:px-8">
        <div className="font-display text-2xl font-normal tracking-tight text-foreground/95 sm:text-3xl" data-testid="text-brand">
          Life Script
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/insights"
            className="flex items-center gap-1.5 rounded-full border border-border/80 px-3 py-1.5 font-mono text-[10px] text-muted-foreground transition hover:border-foreground/30 hover:text-foreground"
            data-testid="link-insights"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Insights
          </Link>
          <HowToPlayButton />
          {profile && (
            <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              {trackCompletedCount} / {trackChapters.length || 5} rewritten
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 sm:px-8">
        {!profile ? (
          /* ---------- FIRST-TIME ONBOARDING + TUTORIAL ENTRY ---------- */
          <>
            <section className="rise pt-10 sm:pt-14" data-testid="section-onboarding">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
                Welcome to Life Script
              </p>
              <h1 className="font-display mt-4 max-w-2xl text-4xl font-light leading-[1.06] tracking-tight sm:text-6xl">
                Practice holding your ground in rooms that test your <em className="text-primary">judgment</em>.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/75 sm:text-lg">
                Start with a quick 3-minute guided walkthrough to learn how the voice controls, Autonomy meter, and game tape work. Then pick your world to unlock five tailored scenarios.
              </p>

              {/* Guided onboarding roadmap */}
              <div className="mt-8 grid gap-3 rounded-2xl border border-border/70 bg-card/35 p-4 sm:grid-cols-3 sm:gap-5 sm:p-5" data-testid="section-how-it-works">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">Step 01 / Guided Tutorial</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
                    Play The Friday 5 PM Favor with step-by-step hints on recording, reviewing, and staying calm under pushback.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">Step 02 / Pick Your Profile</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
                    After the tutorial, choose Financial Markets, Corporate Leadership, or Startup Founders & VCs.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Step 03 / Review Game Tape</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground/75">
                    Each finished scene unlocks turn-by-turn grading, pro-level phrasing, and the hidden psychological game.
                  </p>
                </div>
              </div>

              {/* Featured Tutorial Card */}
              <div
                className="mt-8 rounded-2xl border border-primary/45 bg-gradient-to-br from-primary/10 via-card/65 to-card/45 p-6 sm:p-8"
                data-testid="card-tutorial-hero"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.25em]">
                  <span className="flex items-center gap-1.5 text-primary">
                    <Sparkles className="h-3.5 w-3.5" /> Start here / Guided Tutorial
                  </span>
                  <span className="text-muted-foreground">3 minutes / 5 turns</span>
                </div>
                <h2 className="font-display mt-3 text-3xl font-light tracking-tight text-foreground sm:text-4xl">
                  {tutorialChapter?.title ?? "The Friday 5 PM Favor"}
                </h2>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-foreground/75">
                  {tutorialChapter?.setting ?? "Office breakroom, 4:52 PM before a long weekend"}. Learn how to spot an unspoken hook, use click-to-record voice review, and hold a calm boundary while Marcus presses you.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Link
                    href="/chapter/friday-favor"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:translate-y-[-1px]"
                    data-testid="button-start-tutorial"
                  >
                    <Play className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    {tutorialDone ? "Replay Guided Tutorial" : "Start Guided Tutorial"}
                  </Link>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Includes live walkthrough hints
                  </span>
                </div>
              </div>
            </section>

            {/* Quick profile chooser for returning users or those who want to jump ahead */}
            <section className="mt-12" data-testid="section-profile-chooser">
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
                  {tutorialDone ? "Choose your profile to begin" : "Or skip ahead and choose your profile"}
                </p>
                <span className="font-mono text-[10px] text-muted-foreground">5 rooms per track</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {PROFILES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectProfile(p.id)}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-card/45 p-5 text-left transition hover:border-primary/45 hover:bg-card/75"
                    data-testid={`button-select-profile-${p.id}`}
                  >
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                        {p.audience}
                      </p>
                      <h3 className="font-display mt-2.5 text-xl font-light tracking-tight text-foreground transition group-hover:text-primary">
                        {p.label}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-foreground/70">
                        {p.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/70 transition group-hover:translate-x-0.5 group-hover:text-primary">
                      Open track <ArrowRight className="h-3 w-3" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          /* ---------- ACTIVE PROFILE CHAPTER LIBRARY ---------- */
          <>
            <section className="rise pt-10 sm:pt-14">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
                  {activeProfileDef?.audience}
                </p>
                <Link
                  href="/chapter/friday-favor"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/80 px-3 py-1 font-mono text-[10px] text-muted-foreground transition hover:border-foreground/30 hover:text-foreground"
                  data-testid="link-replay-tutorial"
                >
                  <RotateCcw className="h-3 w-3" /> Tutorial: Friday 5 PM
                </Link>
              </div>

              <h1 className="font-display mt-4 max-w-2xl text-4xl font-light leading-[1.06] tracking-tight sm:text-5xl">
                {activeProfileDef?.label}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/75">
                {activeProfileDef?.description}
              </p>

              {/* Profile switcher pills */}
              <div className="mt-6 flex flex-wrap items-center gap-2" data-testid="switcher-profiles">
                <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Profile:
                </span>
                {PROFILES.map((p) => {
                  const active = p.id === profile;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => selectProfile(p.id)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition",
                        active
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border bg-card/35 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                      )}
                      data-testid={`button-switch-profile-${p.id}`}
                    >
                      {p.shortLabel}
                    </button>
                  );
                })}
              </div>
            </section>

            {chaptersQ.isLoading && (
              <section className="mt-10 grid gap-4 sm:grid-cols-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-44 animate-pulse rounded-2xl border border-border bg-card/40" />
                ))}
              </section>
            )}

            {chaptersQ.isError && (
              <section className="mt-10 rounded-2xl border border-destructive/40 bg-card/50 p-6">
                <p className="font-mono text-xs text-destructive">Could not load the chapter library. Refresh to try again.</p>
              </section>
            )}

            {!chaptersQ.isLoading && trackChapters.length > 0 && (
              <section className="mt-10 grid gap-4 sm:grid-cols-2" data-testid="grid-chapters">
                {trackChapters.map((chapter) => {
                  const done = completed.has(chapter.id);
                  return (
                    <Link
                      key={chapter.id}
                      href={`/chapter/${chapter.id}`}
                      className="group relative flex flex-col justify-between rounded-2xl border border-border bg-card/45 p-6 transition hover:border-primary/45 hover:bg-card/75"
                      data-testid={`card-chapter-${chapter.id}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.25em]">
                          <span className="text-primary">Room {String(chapter.number).padStart(2, "0")}</span>
                          <span className="text-muted-foreground">{chapter.category}</span>
                        </div>
                        <h2 className="font-display mt-3 text-2xl font-light tracking-tight text-foreground transition group-hover:text-primary">
                          {chapter.title}
                        </h2>
                        <p className="mt-2.5 text-sm leading-relaxed text-foreground/70">
                          {chapter.setting}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-primary/35 font-display text-xs italic text-primary">
                            {chapter.npc_initial}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">{chapter.npc_name}</span>
                        </div>

                        {done ? (
                          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Rewritten
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/70 transition group-hover:translate-x-0.5 group-hover:text-primary">
                            Enter <ArrowRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </section>
            )}
          </>
        )}

        <p className="mt-16 max-w-lg font-mono text-[10px] leading-relaxed text-muted-foreground/80" data-testid="text-disclaimer">
          An educational decision-making and communication practice space inspired by Transactional Analysis, Thinking in Bets, and Fooled by Randomness. Not therapy, and not a substitute for a licensed professional.
        </p>
      </main>

      <TelemetryDrawer sessionId={null} sessionCost={null} />
    </div>
  );
}
