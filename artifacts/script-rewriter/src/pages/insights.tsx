import { useState } from "react";
import { Link } from "wouter";
import {
  useGetAnalyticsSummary,
  getGetAnalyticsSummaryQueryKey,
  type GetAnalyticsSummaryProfile,
} from "@workspace/api-client-react";
import { ArrowLeft, BarChart3, Check, Copy, RefreshCw, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const PROFILE_LABELS: Record<string, string> = {
  markets: "Financial Markets & Investing",
  corporate: "Corporate Leadership & Strategy",
  founders: "Startup Founders & VCs",
  tutorial: "Guided Tutorial",
};

const FILTER_OPTIONS: { value: GetAnalyticsSummaryProfile | "all"; label: string }[] = [
  { value: "all", label: "All Profiles" },
  { value: "markets", label: "Markets & Investing" },
  { value: "corporate", label: "Corporate & Strategy" },
  { value: "founders", label: "Founders & VCs" },
  { value: "tutorial", label: "Tutorial" },
];

export default function Insights() {
  const [filter, setFilter] = useState<GetAnalyticsSummaryProfile | "all">("all");
  const [copied, setCopied] = useState(false);

  const params = filter === "all" ? undefined : { profile: filter };
  const summaryQ = useGetAnalyticsSummary(params, {
    query: { queryKey: getGetAnalyticsSummaryQueryKey(params) },
  });
  const data = summaryQ.data;

  const copyShareableSummary = async () => {
    if (!data) return;
    const scopeLabel = filter === "all" ? "All Profiles" : PROFILE_LABELS[filter] ?? filter;
    const lines = [
      `Life Script Benchmark Snapshot (${scopeLabel})`,
      `- Completed plays: ${data.total_sessions} (${data.total_turns} turns evaluated)`,
      `- Rewrite rate: ${data.rewrite_rate}% (avg final Autonomy: ${data.avg_final_autonomy}%)`,
      `- Most common trap: ${data.most_common_trap ?? "Not enough data yet"}`,
      `- Pressure habits: ${data.pressure_habits.avg_apologies_per_turn} apologies/turn, ${data.pressure_habits.avg_fillers_per_turn} hedging words/turn`,
      `- Winning vs. losing runs: ${data.pressure_habits.win_avg_apologies} vs. ${data.pressure_habits.loss_avg_apologies} apologies/turn; ${data.pressure_habits.win_avg_fillers} vs. ${data.pressure_habits.loss_avg_fillers} hedging words/turn`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden pb-24">
      <div className="flicker pointer-events-none absolute left-1/2 top-0 h-px w-[60%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 pt-6 sm:px-8">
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
            data-testid="link-back-library"
          >
            <ArrowLeft className="h-3 w-3" /> Library
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => summaryQ.refetch()}
            className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 font-mono text-[10px] text-muted-foreground transition hover:text-foreground"
            data-testid="button-refresh-insights"
          >
            <RefreshCw className={cn("h-3 w-3", summaryQ.isFetching && "animate-spin")} />
            Refresh
          </button>
          <button
            type="button"
            onClick={copyShareableSummary}
            disabled={!data}
            className="flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 font-mono text-[10px] font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-40"
            data-testid="button-copy-summary"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied summary" : "Copy shareable summary"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        <section className="rise pt-10 sm:pt-12">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
            <BarChart3 className="h-3.5 w-3.5" /> Player Benchmarks & Insights
          </p>
          <h1 className="font-display mt-3 text-4xl font-light tracking-tight sm:text-5xl">
            How decision makers handle the room.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/75">
            Live anonymized metrics stored in PostgreSQL across profiles and scenarios: rewrite rates, most common psychological traps, and pressure habits (apologies and hedging words).
          </p>

          {/* Profile filter pills */}
          <div className="mt-6 flex flex-wrap items-center gap-2" data-testid="filter-insights-profile">
            {FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFilter(opt.value)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition",
                    active
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-card/35 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                  )}
                  data-testid={`button-filter-${opt.value}`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {summaryQ.isLoading && (
          <section className="mt-10 grid gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl border border-border bg-card/40" />
            ))}
          </section>
        )}

        {summaryQ.isError && (
          <section className="mt-10 rounded-2xl border border-destructive/40 bg-card/50 p-6">
            <p className="font-mono text-xs text-destructive">Could not load analytics summary. Try refreshing.</p>
          </section>
        )}

        {data && (
          <>
            {/* Top KPI Cards */}
            <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="section-kpis">
              <div className="rounded-2xl border border-border bg-card/45 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Completed Plays
                </p>
                <p className="font-display mt-2 text-4xl font-light text-foreground" data-testid="kpi-total-sessions">
                  {data.total_sessions}
                </p>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  {data.active_sessions} in progress / {data.total_turns} turns
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card/45 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                  Rewrite Rate
                </p>
                <p className="font-display mt-2 text-4xl font-light text-accent" data-testid="kpi-rewrite-rate">
                  {data.total_sessions > 0 ? `${data.rewrite_rate}%` : "No data"}
                </p>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  Avg final Autonomy: {data.total_sessions > 0 ? `${data.avg_final_autonomy}%` : "n/a"}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card/45 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
                  Most Common Trap
                </p>
                <p className="font-display mt-2 text-2xl font-light text-foreground" data-testid="kpi-common-trap">
                  {data.most_common_trap ?? "None yet"}
                </p>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  Top non-Grounded-Adult turn
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card/45 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Report Opt-Ins
                </p>
                <p className="font-display mt-2 text-4xl font-light text-foreground" data-testid="kpi-subscribers">
                  {data.subscriber_count}
                </p>
                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                  Stored privately in DB
                </p>
              </div>
            </section>

            {/* Ego State Breakdown + Pressure Habits */}
            <section className="mt-8 grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card/45 p-6" data-testid="card-ego-breakdown">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                  Ego State Split
                </p>
                <h2 className="font-display mt-2 text-2xl font-light">Where players get hooked</h2>
                <div className="mt-5 space-y-4">
                  {data.ego_state_breakdown.map((row) => (
                    <div key={row.ego_state}>
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span
                          className={cn(
                            row.ego_state === "Grounded Adult" ? "text-accent" : "text-foreground/85",
                          )}
                        >
                          {row.ego_state}
                        </span>
                        <span className="text-muted-foreground">
                          {row.pct}% ({row.count})
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted/60">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            row.ego_state === "Grounded Adult" ? "bg-accent" : "bg-primary/80",
                          )}
                          style={{ width: `${Math.min(100, row.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card/45 p-6" data-testid="card-pressure-habits">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                  Pressure Habits
                </p>
                <h2 className="font-display mt-2 text-2xl font-light">Apologies, hedging, and mode</h2>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Apologies / turn
                    </p>
                    <p className="font-display mt-1 text-3xl font-light">
                      {data.pressure_habits.avg_apologies_per_turn}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      Wins: {data.pressure_habits.win_avg_apologies} / Losses: {data.pressure_habits.loss_avg_apologies}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Hedging words / turn
                    </p>
                    <p className="font-display mt-1 text-3xl font-light">
                      {data.pressure_habits.avg_fillers_per_turn}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      Wins: {data.pressure_habits.win_avg_fillers} / Losses: {data.pressure_habits.loss_avg_fillers}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Avg words / turn
                    </p>
                    <p className="font-display mt-1 text-3xl font-light">
                      {data.pressure_habits.avg_words_per_turn}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      Voice vs. Text
                    </p>
                    <p className="font-display mt-1 text-3xl font-light">
                      {data.pressure_habits.voice_turn_pct}%
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      turns spoken by voice
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Cross-Profile Comparison */}
            <section className="mt-8 rounded-2xl border border-border bg-card/45 p-6" data-testid="table-by-profile">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
                Cross-Profile Comparison
              </p>
              <h2 className="font-display mt-2 text-2xl font-light">Results by user profile</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      <th className="pb-3 pr-4">Profile</th>
                      <th className="pb-3 pr-4">Completed</th>
                      <th className="pb-3 pr-4">Rewrite Rate</th>
                      <th className="pb-3 pr-4">Avg Autonomy</th>
                      <th className="pb-3">Most Common Trap</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {data.by_profile.map((p) => (
                      <tr key={p.profile}>
                        <td className="py-3 pr-4 font-medium text-foreground">
                          {PROFILE_LABELS[p.profile] ?? p.profile}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                          {p.completed_sessions}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-accent">
                          {p.completed_sessions > 0 ? `${p.rewrite_rate}%` : "n/a"}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-foreground/85">
                          {p.completed_sessions > 0 ? `${p.avg_final_autonomy}%` : "n/a"}
                        </td>
                        <td className="py-3 font-mono text-xs text-primary">
                          {p.most_common_trap ?? "n/a"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Room-by-Room Breakdown */}
            <section className="mt-8 rounded-2xl border border-border bg-card/45 p-6" data-testid="table-by-chapter">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Room-by-Room Breakdown
              </p>
              <h2 className="font-display mt-2 text-2xl font-light">Performance by scenario</h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border/70 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      <th className="pb-3 pr-4">Scenario</th>
                      <th className="pb-3 pr-4">Track</th>
                      <th className="pb-3 pr-4">Plays</th>
                      <th className="pb-3 pr-4">Rewrite %</th>
                      <th className="pb-3 pr-4">Top Trap</th>
                      <th className="pb-3 pr-4">Apol/Turn</th>
                      <th className="pb-3">Hedge/Turn</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {data.by_chapter.map((ch) => (
                      <tr key={ch.chapter_id}>
                        <td className="py-3 pr-4">
                          <Link
                            href={`/chapter/${ch.chapter_id}`}
                            className="font-medium text-foreground transition hover:text-primary"
                          >
                            {ch.title}
                          </Link>
                        </td>
                        <td className="py-3 pr-4 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                          {ch.track}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                          {ch.completed_sessions}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-accent">
                          {ch.completed_sessions > 0 ? `${ch.rewrite_rate}%` : "n/a"}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-primary">
                          {ch.most_common_trap ?? "n/a"}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-foreground/80">
                          {ch.avg_apologies_per_turn}
                        </td>
                        <td className="py-3 font-mono text-xs text-foreground/80">
                          {ch.avg_fillers_per_turn}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="mt-8 flex items-start gap-3 rounded-xl border border-border/60 bg-card/30 p-4 font-mono text-[11px] text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <p>
                Privacy note: Raw player transcripts are never written to PostgreSQL analytics tables. Optional benchmark-report emails are stored separately in the benchmark_subscribers table in your database so individual gameplay stays private.
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
