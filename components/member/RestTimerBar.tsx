import { formatRest } from "@/lib/utils";

interface RestTimerBarProps {
  remaining: number;
  total: number;
  nextLabel: string;
  onAddTime: () => void;
  onSkip: () => void;
}

export function RestTimerBar({
  remaining,
  total,
  nextLabel,
  onAddTime,
  onSkip,
}: RestTimerBarProps) {
  const safeTotal = Math.max(1, total);
  const fraction = Math.min(1, Math.max(0, remaining / safeTotal));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - fraction);

  return (
    <div
      className="animate-rest-in mx-3 mb-2 shrink-0 overflow-hidden rounded-2xl border border-emerald-400/25 bg-[#0b1611] shadow-[0_24px_50px_-22px_rgba(0,0,0,0.95)]"
      role="status"
      aria-live="polite"
      aria-label={`Rest timer, ${formatRest(remaining)} remaining`}
    >
      <div className="flex items-center gap-3 px-3.5 py-3">
        <div className="relative grid h-12 w-12 shrink-0 place-items-center">
          <svg viewBox="0 0 48 48" className="absolute inset-0 h-12 w-12 -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3.5" />
            <circle
              cx="24"
              cy="24"
              r={radius}
              fill="none"
              stroke="#34d399"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 0.35s linear" }}
            />
          </svg>
          <span className="relative font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-emerald-300">
            Rest
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-300/80">
              Rest timer
            </span>
            <span className="font-mono text-[21px] font-bold leading-none tabular-nums text-white">
              {formatRest(remaining)}
            </span>
          </div>
          <p className="mt-1 truncate text-[10.5px] font-medium text-zinc-400">
            Up next · {nextLabel}
          </p>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-emerald-400 transition-[width] duration-300 ease-linear"
              style={{ width: `${fraction * 100}%` }}
            />
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1.5">
          <button
            type="button"
            onClick={onAddTime}
            className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1.5 font-mono text-[9px] font-bold leading-none text-emerald-300 transition hover:bg-emerald-400/20 active:scale-95"
            aria-label="Add 15 seconds to rest timer"
          >
            +15s
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 font-mono text-[9px] font-bold leading-none text-zinc-300 transition hover:bg-white/[0.08] active:scale-95"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
