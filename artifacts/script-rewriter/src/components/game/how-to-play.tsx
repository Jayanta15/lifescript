import { useEffect, useState } from "react";
import { HelpCircle, Mic, Gauge, BookOpen, Volume2, Feather, X } from "lucide-react";

export function HowToPlayButton() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-full border border-border/80 px-3 py-1.5 font-mono text-[10px] text-muted-foreground transition hover:border-foreground/30 hover:text-foreground"
        data-testid="button-how-to-play"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        How to play
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-to-play-title"
          data-testid="dialog-how-to-play"
        >
          <div
            className="rise relative max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-[hsl(258_22%_8%)] p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary">Guide</p>
                <h2 id="how-to-play-title" className="font-display mt-2 text-3xl font-light tracking-tight">
                  How to play Life Script
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                aria-label="Close guide"
                data-testid="button-close-how-to-play"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-foreground/75">
              Each chapter puts you in a realistic conversation where the other person is subtly pulling you into an unhelpful habit. Your goal is to stay calm, clear, and grounded across five turns.
            </p>

            <ol className="mt-6 space-y-4">
              <li className="flex gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-primary/40 text-primary">
                  <Mic className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">1. Record and review, or type</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Click the microphone button to start speaking, then click again to stop. You can quickly review or edit any misheard terms before sending, or switch to <span className="text-foreground/90">Type</span> at any time.
                  </p>
                </div>
              </li>

              <li className="flex gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/40 text-accent">
                  <Gauge className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">2. Hold your ground to 80+ Autonomy</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Characters escalate on early turns and do not fold easily. Calm, clear, factual pushback raises your Autonomy. Reach <span className="text-foreground/90">80 or higher</span> across sustained pushback within 5 turns to rewrite the script.
                  </p>
                </div>
              </li>

              <li className="flex gap-3.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-foreground/80">
                  <BookOpen className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">3. Review your game tape and debrief</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    When the scene ends, you get a turn-by-turn breakdown of your actual lines, your turning point, sharper pro-level phrasing, and the hidden psychological and decision-making framework.
                  </p>
                </div>
              </li>
            </ol>

            <div className="mt-6 rounded-xl border border-border/80 bg-card/45 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Scene controls</p>
              <div className="mt-3 space-y-2.5 text-xs text-muted-foreground">
                <p className="flex items-start gap-2.5">
                  <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground/80" />
                  <span>
                    <strong className="font-medium text-foreground/90">Voices on / Muted:</strong> Plays the other character's replies out loud. Mute it to play silently in text.
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Feather className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[hsl(300_30%_75%)]" />
                  <span>
                    <strong className="font-medium text-foreground/90">Whisper on / off:</strong> Reads the italic "Old script" inner thought aloud after the character speaks. Off by default for a faster pace.
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground transition hover:opacity-90"
                data-testid="button-got-it"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
