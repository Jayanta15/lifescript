export function AutonomyMeter({ value, turn, maxTurns = 5 }: { value: number; turn: number; maxTurns?: number }) {
  const v = Math.max(0, Math.min(100, value));
  const reachedGoal = v >= 80;
  const statusLabel =
    v >= 80 ? "In control" : v >= 50 ? "Holding ground" : "Under pressure";

  return (
    <div className="w-full" data-testid="meter-autonomy">
      <div className="mb-2.5 flex items-baseline justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em]">
        <div className="flex items-baseline gap-2.5">
          <span className="text-muted-foreground">Autonomy</span>
          <span className="text-sm font-medium tracking-normal text-foreground" data-testid="text-autonomy">
            {Math.round(v)}%
          </span>
          <span
            className={
              reachedGoal
                ? "text-accent"
                : v >= 50
                  ? "text-foreground/70"
                  : "text-primary/90"
            }
          >
            {statusLabel}
          </span>
        </div>
        <span className="text-muted-foreground">
          Turn <span className="text-foreground" data-testid="text-turn-count">{Math.min(turn, maxTurns)}</span> / {maxTurns}
        </span>
      </div>

      <div className="relative h-[6px] rounded-full bg-muted">
        <div
          className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-gradient-to-r from-[hsl(300_22%_45%)] via-primary to-accent transition-transform duration-1000 ease-out"
          style={{ transform: `scaleX(${v / 100})` }}
        />
        <div
          className="absolute -top-1.5 h-[18px] w-px bg-foreground/70"
          style={{ left: "80%" }}
          title="Reach 80% or higher to win the room"
        />
      </div>

      <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-muted-foreground">
        <span>0% Hooked</span>
        <span className={reachedGoal ? "text-accent" : "text-foreground/75"}>
          {reachedGoal ? "80%+ target reached" : "Target: 80%+ to win"}
        </span>
      </div>
    </div>
  );
}
