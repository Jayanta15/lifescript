import { createHash } from "node:crypto";
import { and, count, eq } from "drizzle-orm";
import {
  db,
  analyticsSessionsTable,
  analyticsTurnsTable,
  benchmarkSubscribersTable,
} from "@workspace/db";
import { CHAPTERS, getChapter, type ChapterTrack } from "./chapters";
import type { Evaluation } from "./guardrails";
import type { Session } from "./store";

const EGO_STATES = [
  "Grounded Adult",
  "Adapted Child",
  "Rebellious Child",
  "Critical Parent",
] as const;

const TRAP_STATES = new Set(["Adapted Child", "Rebellious Child", "Critical Parent"]);

function hashPlayer(owner: string): string {
  return createHash("sha256").update(owner).digest("hex").slice(0, 32);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function topTrap(turns: { detectedEgoState: string }[]): string | null {
  const counts = new Map<string, number>();
  for (const t of turns) {
    if (!TRAP_STATES.has(t.detectedEgoState)) continue;
    counts.set(t.detectedEgoState, (counts.get(t.detectedEgoState) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [state, c] of counts) {
    if (c > bestCount) {
      best = state;
      bestCount = c;
    }
  }
  return best;
}

export async function recordSessionStart(
  owner: string,
  session: Session,
  profile?: ChapterTrack,
): Promise<void> {
  try {
    const chapter = getChapter(session.chapter_id);
    const resolvedProfile = profile ?? chapter.track;
    await db
      .insert(analyticsSessionsTable)
      .values({
        sessionId: session.session_id,
        playerHash: hashPlayer(owner),
        profile: resolvedProfile,
        chapterId: chapter.id,
        berneGame: chapter.berne_game,
        status: session.status,
        finalAutonomy: Math.round(session.autonomy),
        turnCount: session.turn_count,
      })
      .onConflictDoNothing();
  } catch (err) {
    console.warn("Failed to record analytics session start:", err);
  }
}

export async function recordTurnAndSession(
  session: Session,
  heuristics: { word_count: number; apology_count: number; filler_words_detected: string[] },
  evaluation: Evaluation,
  inputMode: "text" | "voice",
): Promise<void> {
  try {
    await db.insert(analyticsTurnsTable).values({
      sessionId: session.session_id,
      turnNumber: session.turn_count,
      detectedEgoState: evaluation.detected_ego_state,
      autonomyDelta: Math.round(evaluation.autonomy_delta),
      autonomyAfter: Math.round(session.autonomy),
      scriptBroken: evaluation.script_broken,
      inputMode,
      wordCount: heuristics.word_count,
      apologyCount: heuristics.apology_count,
      fillerCount: heuristics.filler_words_detected.length,
    });

    await db
      .update(analyticsSessionsTable)
      .set({
        status: session.status,
        finalAutonomy: Math.round(session.autonomy),
        turnCount: session.turn_count,
        completedAt: session.status !== "playing" ? new Date() : null,
      })
      .where(eq(analyticsSessionsTable.sessionId, session.session_id));
  } catch (err) {
    console.warn("Failed to record analytics turn:", err);
  }
}

export async function getAnalyticsSummary(profileFilter?: ChapterTrack) {
  const allSessions = await db.select().from(analyticsSessionsTable);
  const allTurns = await db.select().from(analyticsTurnsTable);
  const [subCountRow] = await db.select({ value: count() }).from(benchmarkSubscribersTable);

  const filteredSessions = profileFilter
    ? allSessions.filter((s) => s.profile === profileFilter)
    : allSessions;
  const filteredSessionIds = new Set(filteredSessions.map((s) => s.sessionId));
  const filteredTurns = allTurns.filter((t) => filteredSessionIds.has(t.sessionId));

  const completedSessions = filteredSessions.filter((s) => s.status !== "playing");
  const activeSessions = filteredSessions.filter((s) => s.status === "playing");
  const wonSessions = completedSessions.filter((s) => s.status === "won");
  const wonSessionIds = new Set(wonSessions.map((s) => s.sessionId));
  const lostSessionIds = new Set(
    completedSessions.filter((s) => s.status === "ended").map((s) => s.sessionId),
  );

  const totalSessions = completedSessions.length;
  const rewriteRate = totalSessions > 0 ? round1((wonSessions.length / totalSessions) * 100) : 0;
  const avgFinalAutonomy =
    totalSessions > 0
      ? round1(completedSessions.reduce((acc, s) => acc + s.finalAutonomy, 0) / totalSessions)
      : 0;

  const totalTurns = filteredTurns.length;
  const egoStateBreakdown = EGO_STATES.map((state) => {
    const c = filteredTurns.filter((t) => t.detectedEgoState === state).length;
    return {
      ego_state: state,
      count: c,
      pct: totalTurns > 0 ? round1((c / totalTurns) * 100) : 0,
    };
  });

  const avgOf = (rows: typeof filteredTurns, getter: (r: (typeof filteredTurns)[number]) => number) =>
    rows.length > 0 ? round2(rows.reduce((sum, r) => sum + getter(r), 0) / rows.length) : 0;

  const winTurns = filteredTurns.filter((t) => wonSessionIds.has(t.sessionId));
  const lossTurns = filteredTurns.filter((t) => lostSessionIds.has(t.sessionId));
  const voiceTurns = filteredTurns.filter((t) => t.inputMode === "voice").length;

  const pressureHabits = {
    avg_apologies_per_turn: avgOf(filteredTurns, (t) => t.apologyCount),
    avg_fillers_per_turn: avgOf(filteredTurns, (t) => t.fillerCount),
    avg_words_per_turn: round1(avgOf(filteredTurns, (t) => t.wordCount)),
    win_avg_apologies: avgOf(winTurns, (t) => t.apologyCount),
    loss_avg_apologies: avgOf(lossTurns, (t) => t.apologyCount),
    win_avg_fillers: avgOf(winTurns, (t) => t.fillerCount),
    loss_avg_fillers: avgOf(lossTurns, (t) => t.fillerCount),
    voice_turn_pct: totalTurns > 0 ? round1((voiceTurns / totalTurns) * 100) : 0,
  };

  // Cross-profile comparison always uses allSessions so you can compare profiles side-by-side
  const profileKeys: ChapterTrack[] = ["markets", "corporate", "founders", "tutorial"];
  const byProfile = profileKeys.map((p) => {
    const pSessions = allSessions.filter((s) => s.profile === p && s.status !== "playing");
    const pIds = new Set(allSessions.filter((s) => s.profile === p).map((s) => s.sessionId));
    const pTurns = allTurns.filter((t) => pIds.has(t.sessionId));
    const pWon = pSessions.filter((s) => s.status === "won").length;
    return {
      profile: p,
      completed_sessions: pSessions.length,
      rewrite_rate: pSessions.length > 0 ? round1((pWon / pSessions.length) * 100) : 0,
      avg_final_autonomy:
        pSessions.length > 0
          ? round1(pSessions.reduce((sum, s) => sum + s.finalAutonomy, 0) / pSessions.length)
          : 0,
      most_common_trap: topTrap(pTurns),
    };
  });

  // Room-by-room breakdown (filtered to active profile if selected)
  const visibleChapters = profileFilter
    ? CHAPTERS.filter((c) => c.track === profileFilter)
    : CHAPTERS;

  const byChapter = visibleChapters.map((ch) => {
    const chCompleted = filteredSessions.filter(
      (s) => s.chapterId === ch.id && s.status !== "playing",
    );
    const chAllIds = new Set(
      filteredSessions.filter((s) => s.chapterId === ch.id).map((s) => s.sessionId),
    );
    const chTurns = filteredTurns.filter((t) => chAllIds.has(t.sessionId));
    const chWon = chCompleted.filter((s) => s.status === "won").length;
    return {
      chapter_id: ch.id,
      title: ch.title,
      track: ch.track,
      berne_game: ch.berne_game,
      completed_sessions: chCompleted.length,
      rewrite_rate: chCompleted.length > 0 ? round1((chWon / chCompleted.length) * 100) : 0,
      avg_final_autonomy:
        chCompleted.length > 0
          ? round1(chCompleted.reduce((sum, s) => sum + s.finalAutonomy, 0) / chCompleted.length)
          : 0,
      most_common_trap: topTrap(chTurns),
      avg_apologies_per_turn: avgOf(chTurns, (t) => t.apologyCount),
      avg_fillers_per_turn: avgOf(chTurns, (t) => t.fillerCount),
    };
  });

  return {
    total_sessions: totalSessions,
    active_sessions: activeSessions.length,
    total_turns: totalTurns,
    rewrite_rate: rewriteRate,
    avg_final_autonomy: avgFinalAutonomy,
    most_common_trap: topTrap(filteredTurns),
    ego_state_breakdown: egoStateBreakdown,
    pressure_habits: pressureHabits,
    by_profile: byProfile,
    by_chapter: byChapter,
    subscriber_count: Number(subCountRow?.value ?? 0),
  };
}

export async function getChapterBenchmark(chapterId: string) {
  const chSessions = await db
    .select()
    .from(analyticsSessionsTable)
    .where(eq(analyticsSessionsTable.chapterId, chapterId));
  const completed = chSessions.filter((s) => s.status !== "playing");
  const allIds = new Set(chSessions.map((s) => s.sessionId));
  const allTurns = allIds.size > 0 ? await db.select().from(analyticsTurnsTable) : [];
  const chTurns = allTurns.filter((t) => allIds.has(t.sessionId));

  const won = completed.filter((s) => s.status === "won").length;
  const completedCount = completed.length;

  return {
    chapter_id: chapterId,
    completed_sessions: completedCount,
    enough_data: completedCount >= 5,
    rewrite_rate: completedCount > 0 ? round1((won / completedCount) * 100) : 0,
    avg_final_autonomy:
      completedCount > 0
        ? round1(completed.reduce((sum, s) => sum + s.finalAutonomy, 0) / completedCount)
        : 0,
    most_common_trap: topTrap(chTurns),
    avg_apologies_per_turn:
      chTurns.length > 0
        ? round2(chTurns.reduce((sum, t) => sum + t.apologyCount, 0) / chTurns.length)
        : 0,
    avg_fillers_per_turn:
      chTurns.length > 0
        ? round2(chTurns.reduce((sum, t) => sum + t.fillerCount, 0) / chTurns.length)
        : 0,
  };
}

export async function subscribeBenchmarkEmail(
  email: string,
  profile: ChapterTrack,
  chapterId?: string,
) {
  const normalized = email.trim().toLowerCase();
  const existing = await db
    .select({ id: benchmarkSubscribersTable.id })
    .from(benchmarkSubscribersTable)
    .where(
      and(
        eq(benchmarkSubscribersTable.email, normalized),
        eq(benchmarkSubscribersTable.profile, profile),
      ),
    )
    .limit(1);

  if (existing.length === 0) {
    await db.insert(benchmarkSubscribersTable).values({
      email: normalized,
      profile,
      chapterId: chapterId ?? null,
    });
  }
  return {
    subscribed: true,
    message: "You are on the list. We will share the anonymized benchmark summary once more results are in.",
  };
}
