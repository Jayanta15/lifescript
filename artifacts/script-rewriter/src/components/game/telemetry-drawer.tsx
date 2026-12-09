import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetTraces,
  getGetTracesQueryKey,
  useUpdateTrace,
  useHealthCheck,
  type TurnTrace,
} from "@workspace/api-client-react";
import { Activity, ChevronDown, Copy, Check, ThumbsUp, ThumbsDown, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

function latencyTone(ms: number | null | undefined) {
  if (ms === null || ms === undefined) return "border-border text-muted-foreground";
  if (ms < 1500) return "border-[hsl(150_40%_40%)] bg-[hsl(150_40%_40%/0.12)] text-[hsl(150_50%_70%)]";
  if (ms < 3000) return "border-[hsl(45_70%_45%)] bg-[hsl(45_70%_45%/0.12)] text-[hsl(45_85%_70%)]";
  return "border-[hsl(356_55%_50%)] bg-[hsl(356_55%_50%/0.14)] text-[hsl(356_80%_75%)]";
}

function LatencyPill({ label, ms, note }: { label: string; ms: number | null | undefined; note?: string }) {
  return (
    <div
      className={cn("rounded-full border px-3 py-1 font-mono text-[11px]", latencyTone(ms))}
      data-testid={`badge-latency-${label.toLowerCase()}`}
    >
      {label} <span className="font-medium">{ms === null || ms === undefined ? (note ?? "n/a") : `${Math.round(ms)} ms`}</span>
    </div>
  );
}

export function TelemetryDrawer({
  sessionId,
  sessionCost,
}: {
  sessionId: string | null;
  sessionCost: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const qc = useQueryClient();
  const traces = useGetTraces({
    query: { enabled: open, refetchInterval: open ? 4000 : false, queryKey: getGetTracesQueryKey() },
  });
  const health = useHealthCheck({ query: { enabled: open, queryKey: ["/api/healthz"] } });
  const update = useUpdateTrace();

  const mine = useMemo(
    () => (traces.data ?? []).filter((t) => !sessionId || t.session_id === sessionId).slice().reverse(),
    [traces.data, sessionId],
  );
  const current: TurnTrace | undefined = mine.find((t) => t.turn_id === selected) ?? mine[0];

  useEffect(() => {
    setSelected(null);
  }, [sessionId]);

  const vote = (fb: "up" | "down") => {
    if (!current) return;
    update.mutate(
      { turnId: current.turn_id, data: { feedback: fb } },
      {
        onSuccess: (t) =>
          qc.setQueryData<TurnTrace[]>(getGetTracesQueryKey(), (old) =>
            old?.map((o) => (o.turn_id === t.turn_id ? t : o)),
          ),
      },
    );
  };

  const copy = async () => {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(current, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const inspector = current
    ? {
        raw_transcript: current.raw_transcript,
        input_mode: current.input_mode,
        heuristics: current.heuristics,
        evaluation: current.evaluation ?? null,
        tokens: { prompt: current.prompt_tokens, completion: current.completion_tokens },
        model: current.model,
        cost_basis: current.cost_basis,
        timing_status: current.timing_status,
        error: current.error,
        audio_error: current.audio_error,
        raw_llm_output: current.raw_llm_output,
      }
    : null;

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 font-mono text-[11px] text-muted-foreground backdrop-blur transition hover:text-foreground",
          open && "text-foreground",
        )}
        data-testid="button-toggle-telemetry"
        aria-expanded={open}
      >
        <Activity className="h-3.5 w-3.5" />
        Telemetry / Trace
        <ChevronDown className={cn("h-3 w-3 transition-transform", !open && "rotate-180")} />
      </button>

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 max-h-[72dvh] overflow-y-auto border-t border-border bg-[hsl(258_22%_6%/0.96)] backdrop-blur-xl transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
          open ? "translate-y-0" : "pointer-events-none translate-y-full",
        )}
        data-testid="drawer-telemetry"
        aria-hidden={!open}
      >
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-5 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">Developer telemetry</h2>
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground" data-testid="status-health">
              <span className={cn("h-1.5 w-1.5 rounded-full", health.data?.status === "ok" ? "bg-[hsl(150_50%_55%)]" : health.isError ? "bg-destructive" : "bg-muted-foreground")} />
              api {health.data?.status ?? (health.isError ? "unreachable" : "checking")}
            </span>
            <button onClick={() => traces.refetch()} className="ml-auto flex items-center gap-1 font-mono text-[10px] text-muted-foreground hover:text-foreground" data-testid="button-refresh-traces">
              <RefreshCw className={cn("h-3 w-3", traces.isFetching && "animate-spin")} /> refresh
            </button>
          </div>

          {traces.isLoading ? (
            <div className="space-y-3">
              <div className="h-7 w-2/3 animate-pulse rounded-full bg-muted" />
              <div className="h-40 animate-pulse rounded-lg bg-muted" />
            </div>
          ) : traces.isError ? (
            <div className="rounded-lg border border-destructive/40 p-4 text-sm text-muted-foreground">
              Traces could not be loaded.{" "}
              <button className="text-primary underline" onClick={() => traces.refetch()} data-testid="button-retry-traces">Retry</button>
            </div>
          ) : !current ? (
            <div className="rounded-lg border border-dashed border-border px-6 py-10 text-center" data-testid="empty-traces">
              <p className="font-display text-lg italic text-foreground/80">No turns traced yet.</p>
              <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                Speak or type your first reply to Marcus. Each real turn appears here with its latency, cost and evaluation.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <LatencyPill label="STT" ms={current.stt_ms} />
                  <LatencyPill label="LLM" ms={current.llm_ms} />
                  <LatencyPill label="TTS" ms={current.tts_ms} />
                  <LatencyPill
                    label="Total"
                    ms={current.total_turn_ms}
                    note={current.timing_status === "awaiting_playback" ? "awaiting" : current.timing_status.replace("_", " ")}
                  />
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 font-mono text-[11px]">
                  <dt className="text-muted-foreground">session_id</dt>
                  <dd className="truncate" data-testid="text-trace-session">{current.session_id}</dd>
                  <dt className="text-muted-foreground">turn_id</dt>
                  <dd className="truncate" data-testid="text-trace-turn">{current.turn_id}</dd>
                  <dt className="text-muted-foreground">session cost</dt>
                  <dd data-testid="text-session-cost">
                    {current.cost_basis.startsWith("Unpriced:") ? (
                      <span className="text-muted-foreground">Not configured</span>
                    ) : (
                      <>
                        ${(sessionCost ?? mine.reduce((a, t) => a + t.estimated_cost_usd, 0)).toFixed(5)}
                        <span className="ml-2 text-muted-foreground">turn ${current.estimated_cost_usd.toFixed(5)} (evaluation tokens only, excludes audio and platform credits)</span>
                      </>
                    )}
                  </dd>
                  <dt className="text-muted-foreground">estimate basis</dt>
                  <dd className="text-muted-foreground" data-testid="text-cost-basis">{current.cost_basis}</dd>
                  <dt className="text-muted-foreground">guardrail</dt>
                  <dd className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5",
                        current.guardrail_status === "PASS"
                          ? "border-[hsl(150_40%_40%)] text-[hsl(150_50%_70%)]"
                          : "border-[hsl(356_55%_50%)] text-[hsl(356_80%_75%)]",
                      )}
                      data-testid="badge-guardrail"
                    >
                      {current.guardrail_status}
                    </span>
                    {current.guardrail_reasons.map((r, i) => (
                      <span key={i} className="text-muted-foreground" data-testid={`text-guardrail-reason-${i}`}>{r}</span>
                    ))}
                  </dd>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <button onClick={copy} className="flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 font-mono text-[11px] hover:bg-muted" data-testid="button-copy-trace">
                    {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy trace JSON"}
                  </button>
                  <button
                    onClick={() => vote("up")}
                    disabled={update.isPending}
                    className={cn("flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] hover:bg-muted", current.feedback === "up" ? "border-accent text-accent" : "border-border")}
                    data-testid="button-feedback-up"
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> Good eval
                  </button>
                  <button
                    onClick={() => vote("down")}
                    disabled={update.isPending}
                    className={cn("flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] hover:bg-muted", current.feedback === "down" ? "border-destructive text-destructive" : "border-border")}
                    data-testid="button-feedback-down"
                  >
                    <ThumbsDown className="h-3.5 w-3.5" /> Flag bad eval
                  </button>
                </div>
                {mine.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {mine.map((t, i) => (
                      <button
                        key={t.turn_id}
                        onClick={() => setSelected(t.turn_id)}
                        className={cn("rounded border px-2 py-0.5 font-mono text-[10px]", t.turn_id === current.turn_id ? "border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground")}
                        data-testid={`button-select-trace-${t.turn_id}`}
                      >
                        T{mine.length - i}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <pre className="max-h-[46dvh] overflow-auto rounded-lg border border-border bg-[hsl(258_25%_4%)] p-4 font-mono text-[11px] leading-relaxed text-foreground/85" data-testid="text-trace-json">
                {JSON.stringify(inspector, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
