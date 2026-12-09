import { cn } from "@/lib/utils";

const HEIGHTS = [0.35, 0.6, 0.9, 0.55, 1, 0.7, 0.45, 0.85, 0.5, 0.95, 0.6, 0.4, 0.75, 0.55, 0.3, 0.65, 0.9, 0.5, 0.7, 0.35];

export function Waveform({
  active,
  tone,
  className,
  bars = 20,
}: {
  active: boolean;
  tone: "marcus" | "you" | "inner";
  className?: string;
  bars?: number;
}) {
  const color =
    tone === "marcus" ? "bg-primary" : tone === "you" ? "bg-accent" : "bg-[hsl(300_22%_62%)]";
  return (
    <div
      className={cn("flex h-12 items-center gap-[3px]", active && "wave-on", className)}
      aria-hidden
      data-testid={`waveform-${tone}`}
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn("wave-bar w-[3px] rounded-full", color, active ? "opacity-90" : "opacity-30")}
          style={{
            height: `${HEIGHTS[i % HEIGHTS.length] * 100}%`,
            animationDelay: `${(i * 73) % 600}ms`,
            animationDuration: `${900 + ((i * 131) % 500)}ms`,
          }}
        />
      ))}
    </div>
  );
}
