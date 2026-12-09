export function AutonomyMeter({ value, turn, maxTurns = 5 }: { value: number; turn: number; maxTurns?: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full" data-testid="meter-autonomy">
      <div className="mb-2 flex items-baseline justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <span>Script lock</span>
        <span>
          Turn <span className="text-foreground" data-testid="text-turn-count">{Math.min(turn, maxTurns)}</span> / {maxTurns}
        </span>
        <span>Autonomy</span>
      </div>
      <div className="relative h-[6px] rounded-full bg-muted">
        <div
          className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-gradient-to-r from-[hsl(300_22%_45%)] via-primary to-accent transition-transform duration-1000 ease-out"
          style={{ transform: `scaleX(${v / 100})` }}
        />
        <div className="absolute -top-1.5 h-[18px] w-px bg-foreground/60" style={{ left: "80%" }} />
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
        <span>Please others</span>
        <span className="text-foreground" data-testid="text-autonomy">{Math.round(v)}%</span>
        <span>Redecision at 80</span>
      </div>
    </div>
  );
}
