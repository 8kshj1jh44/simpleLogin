"use client";

import Image from "next/image";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Lock,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import type { MemberExercise } from "@/lib/types";
import { cn } from "@/lib/utils";

interface HealthSheetProps {
  health: "cleared" | "pending";
  booked: boolean;
  onHealthChange: (next: "cleared" | "pending") => void;
  onBook: () => void;
  onClose: () => void;
}

export function HealthSheet({
  health,
  booked,
  onHealthChange,
  onBook,
  onClose,
}: HealthSheetProps) {
  const cleared = health === "cleared";

  return (
    <div
      className="animate-fade-in absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="health-sheet-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up thin-scrollbar max-h-[95%] w-full overflow-y-auto rounded-t-[30px] border-t border-white/[0.1] bg-[#0b0e0c] px-5 pb-5 pt-2.5 shadow-[0_-30px_80px_-20px_rgba(0,0,0,0.9)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
              Pre-session check
            </p>
            <h2
              id="health-sheet-title"
              className="mt-1 font-display text-[30px] font-bold uppercase leading-none tracking-[-0.01em] text-white"
            >
              Health declaration
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white active:scale-95"
            aria-label="Close health declaration"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className={cn(
            "mt-4 rounded-2xl border p-4 transition-colors",
            cleared
              ? "border-emerald-400/20 bg-emerald-400/[0.06]"
              : "border-amber-400/30 bg-amber-400/[0.07]",
          )}
        >
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "grid h-11 w-11 shrink-0 place-items-center rounded-xl",
                cleared ? "bg-emerald-400/15 text-emerald-300" : "bg-amber-400/15 text-amber-300",
              )}
            >
              {cleared ? (
                <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
              ) : (
                <ShieldAlert className="h-5 w-5" strokeWidth={2.2} />
              )}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  "font-display text-[25px] font-semibold uppercase leading-none",
                  cleared ? "text-white" : "text-amber-100",
                )}
              >
                {cleared ? "Cleared to train" : "Awaiting owner clearance"}
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-400">
                {cleared
                  ? "Alex answered “No” to all screening questions on Wednesday 16 Dec, 6:38 am."
                  : "Alex answered “Yes” to a screening question. New bookings stay blocked until the owner reviews the declaration."}
              </p>
            </div>
          </div>

          {!cleared && (
            <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2.5">
              <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-amber-300/80">
                Flagged response
              </p>
              <p className="mt-1 text-[11.5px] font-semibold leading-snug text-zinc-100">
                “I feel unwell or have a new injury.”
              </p>
            </div>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
              Preview state
            </p>
            <p className="text-[10px] text-zinc-500">Toggle to see the hold</p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.07] bg-zinc-950/70 p-1">
            <button
              type="button"
              onClick={() => onHealthChange("cleared")}
              aria-pressed={cleared}
              className={cn(
                "h-9 rounded-lg text-[11px] font-bold transition active:scale-[0.98]",
                cleared
                  ? "bg-emerald-400 text-zinc-950 shadow-[0_6px_16px_-8px_rgba(52,211,153,0.9)]"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
              )}
            >
              Cleared
            </button>
            <button
              type="button"
              onClick={() => onHealthChange("pending")}
              aria-pressed={!cleared}
              className={cn(
                "h-9 rounded-lg text-[11px] font-bold transition active:scale-[0.98]",
                !cleared
                  ? "bg-amber-400 text-zinc-950 shadow-[0_6px_16px_-8px_rgba(251,191,36,0.9)]"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
              )}
            >
              Yes flagged
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-zinc-900/50 p-3.5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/[0.04] text-zinc-300">
            <CalendarDays className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold leading-tight text-zinc-100">
              Thursday 18 December · 6:00 am
            </p>
            <p className="mt-1 text-[10.5px] text-zinc-500">Lower Body · Coach Mia Hartley</p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.12em]",
              cleared ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300",
            )}
          >
            {cleared ? "Open" : "Blocked"}
          </span>
        </div>

        {cleared ? (
          <button
            type="button"
            onClick={onBook}
            disabled={booked}
            className={cn(
              "mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-[11.5px] font-extrabold uppercase tracking-[0.08em] transition",
              booked
                ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30"
                : "bg-emerald-400 text-zinc-950 hover:bg-emerald-300 active:scale-[0.98]",
            )}
          >
            {booked ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2.6} />
                Booked · Thursday 6:00 am
              </>
            ) : (
              <>
                Book Thursday 6:00 am
                <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-800/80 px-4 text-[11px] font-bold uppercase tracking-[0.07em] text-zinc-500 ring-1 ring-inset ring-white/[0.06]"
          >
            <Lock className="h-4 w-4" />
            Booking blocked until cleared
          </button>
        )}
        <p className="mt-2.5 text-center text-[10px] leading-relaxed text-zinc-600">
          Declarations are reviewed before any session can be booked.
        </p>
      </div>
    </div>
  );
}

interface PreviewSheetProps {
  exercise: MemberExercise;
  playing: boolean;
  onTogglePlay: () => void;
  onClose: () => void;
}

export function PreviewSheet({
  exercise,
  playing,
  onTogglePlay,
  onClose,
}: PreviewSheetProps) {
  return (
    <div
      className="animate-fade-in absolute inset-0 z-50 flex items-end bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-sheet-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up thin-scrollbar max-h-[95%] w-full overflow-y-auto rounded-t-[30px] border-t border-white/[0.1] bg-[#0b0e0c] px-5 pb-5 pt-2.5 shadow-[0_-30px_80px_-20px_rgba(0,0,0,0.9)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
              Movement preview · {exercise.code}
            </p>
            <h2
              id="preview-sheet-title"
              className="mt-1 font-display text-[30px] font-bold uppercase leading-[0.95] tracking-[-0.01em] text-white"
            >
              {exercise.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white active:scale-95"
            aria-label="Close movement preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative mt-4 h-[208px] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
          <Image
            src={exercise.image}
            alt={`${exercise.name} technique preview`}
            fill
            sizes="(max-width: 768px) 100vw, 380px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-black/20" />

          <button
            type="button"
            onClick={onTogglePlay}
            className="absolute inset-0 grid place-items-center"
            aria-label={playing ? "Pause technique preview" : "Play technique preview"}
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-zinc-950 shadow-[0_16px_40px_-10px_rgba(0,0,0,0.8)] transition hover:scale-105 active:scale-95">
              {playing ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </span>
          </button>

          <div className="pointer-events-none absolute inset-x-3 bottom-3">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur">
                {playing ? "Playing · demo loop" : "Technique loop · 0:12"}
              </span>
              <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur">
                {exercise.prefix} · {exercise.category}
              </span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/20">
              {playing ? (
                <div className="animate-preview-progress h-full w-full origin-left rounded-full bg-emerald-400" />
              ) : (
                <div className="h-full w-[34%] rounded-full bg-white/70" />
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 rounded-2xl border border-white/[0.07] bg-zinc-950/60 p-3">
          <div>
            <p className="metric-label">Sets</p>
            <p className="mt-0.5 font-mono text-[13px] font-bold text-zinc-100">{exercise.target.sets}</p>
          </div>
          <div>
            <p className="metric-label">Reps</p>
            <p className="mt-0.5 font-mono text-[13px] font-bold text-zinc-100">{exercise.target.reps}</p>
          </div>
          <div>
            <p className="metric-label">Load</p>
            <p className="mt-0.5 font-mono text-[13px] font-bold text-zinc-100">
              {exercise.target.weight === "BW" ? "BW" : `${exercise.target.weight} kg`}
            </p>
          </div>
          <div>
            <p className="metric-label">Rest</p>
            <p className="mt-0.5 font-mono text-[13px] font-bold text-zinc-100">
              {exercise.target.restSec}s
            </p>
          </div>
        </div>

        <div className="mt-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Coach&apos;s setup
          </p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-zinc-300">{exercise.setup}</p>
        </div>

        <div className="mt-4">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Key cues
          </p>
          <ul className="mt-2 space-y-2">
            {[
              exercise.cue,
              exercise.category === "Strength"
                ? "Own every rep: no bounce, no drifting positions."
                : "Quality over speed. Stop the set if the shape breaks.",
            ].map((cue, index) => (
              <li key={cue} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-zinc-300">
                <span className="mt-0.5 grid h-4.5 w-4.5 shrink-0 place-items-center rounded-md bg-emerald-400/12 font-mono text-[9px] font-bold text-emerald-300">
                  {index + 1}
                </span>
                {cue}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
