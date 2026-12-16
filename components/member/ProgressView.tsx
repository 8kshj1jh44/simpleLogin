"use client";

import {
  ArrowLeft,
  CalendarCheck2,
  Dumbbell,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { LIFT_TARGETS, MEMBER_EXERCISES, MEMBER_PBS } from "@/lib/gym-data";
import type { SetLog } from "@/lib/types";
import { cn, formatLoad, parseFirstNumber } from "@/lib/utils";

interface ProgressViewProps {
  logs: Record<string, SetLog>;
  onBackToSession: () => void;
}

function bestLoadFor(exerciseId: string, logs: Record<string, SetLog>) {
  let best: number | null = null;
  for (const [key, log] of Object.entries(logs)) {
    if (!key.startsWith(`${exerciseId}-`) || !log.done) continue;
    const value = parseFirstNumber(log.weight);
    if (value === null) continue;
    if (best === null || value > best) best = value;
  }
  return best;
}

function bestRepsFor(exerciseId: string, logs: Record<string, SetLog>) {
  let best: number | null = null;
  for (const [key, log] of Object.entries(logs)) {
    if (!key.startsWith(`${exerciseId}-`) || !log.done) continue;
    const value = parseFirstNumber(log.reps);
    if (value === null) continue;
    if (best === null || value > best) best = value;
  }
  return best;
}

const STAT_TILES = [
  { icon: CalendarCheck2, value: "5", label: "Sessions done" },
  { icon: Trophy, value: "3", label: "PBs this block" },
  { icon: TrendingUp, value: "18.4k", label: "Kg lifted" },
];

export function ProgressView({ logs, onBackToSession }: ProgressViewProps) {
  const markers = [
    {
      exerciseId: "box-jump",
      label: "Seated Box Jump",
      code: "PLY-03",
      target: 5,
      targetLabel: "5 reps",
      unit: "reps",
    },
    {
      exerciseId: "copenhagen",
      label: "Copenhagen Plank",
      code: "COR-07",
      target: 30,
      targetLabel: "30 s",
      unit: "s",
    },
  ];

  return (
    <div className="animate-view-in px-5 pb-6 pt-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
            Progress
          </p>
          <h1 className="mt-1 font-display text-[36px] font-bold uppercase leading-[0.92] tracking-[-0.01em] text-white">
            Week 3 of 6
          </h1>
          <p className="mt-1.5 text-[11.5px] text-zinc-400">
            Strength &amp; Conditioning · Accumulation phase
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToSession}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-[10px] font-bold text-zinc-200 transition hover:bg-white/[0.08] active:scale-95"
        >
          <ArrowLeft className="h-3 w-3" />
          Today
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {STAT_TILES.map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.label}
              className="rounded-2xl border border-white/[0.07] bg-zinc-900/55 px-3 py-3"
            >
              <Icon className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2.2} />
              <p className="mt-2.5 font-display text-[26px] font-bold leading-none tracking-[-0.01em] text-white">
                {tile.value}
              </p>
              <p className="mt-1 text-[9.5px] font-medium leading-tight text-zinc-500">
                {tile.label}
              </p>
            </div>
          );
        })}
      </div>

      <section className="mt-3 rounded-2xl border border-white/[0.07] bg-zinc-900/55 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-[23px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
              Strength vs plan
            </h2>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-zinc-500">
              Your best logged set this session against the coach&apos;s six-week targets.
            </p>
          </div>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300">
            <Target className="h-4 w-4" />
          </span>
        </div>

        <div className="mt-3 flex items-center gap-4 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-emerald-400" />
            Programme target
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-amber-400" />
            Logged best
          </span>
        </div>

        <div className="mt-4 space-y-4">
          {LIFT_TARGETS.map((lift) => {
            const best = bestLoadFor(lift.exerciseId, logs);
            const max = Math.max(...lift.targets, best ?? 0);
            const targetNow = lift.targets[2];
            const delta = best === null ? null : best - targetNow;
            const deltaLabel =
              delta === null
                ? "Log a set to compare"
                : delta === 0
                  ? "Level with W3 target"
                  : `${delta > 0 ? "+" : "−"}${formatLoad(Math.abs(delta))} kg vs W3 target`;

            return (
              <div
                key={lift.exerciseId}
                className="border-t border-white/[0.06] pt-3.5 first:border-t-0 first:pt-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[12px] font-bold leading-tight text-zinc-100">{lift.name}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-zinc-500">
                      W3 target {lift.targetLabels[2]} kg
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "font-mono text-[12px] font-bold leading-tight",
                        best === null ? "text-zinc-600" : "text-amber-300",
                      )}
                    >
                      {best === null ? "—" : `${formatLoad(best)} kg`}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[8px]",
                        delta !== null && delta >= 0 ? "text-emerald-300/80" : "text-zinc-500",
                      )}
                    >
                      {deltaLabel}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex h-[88px] items-end gap-1.5">
                  {lift.targets.map((value, weekIndex) => (
                    <div
                      key={weekIndex}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                      title={`Week ${weekIndex + 1}: ${lift.targetLabels[weekIndex]} kg target`}
                    >
                      <span
                        className={cn(
                          "font-mono text-[8px] font-semibold leading-none",
                          weekIndex === 2 ? "text-emerald-300" : "text-transparent",
                        )}
                      >
                        {lift.targetLabels[weekIndex]}
                      </span>
                      <div
                        className={cn(
                          "animate-bar-grow w-full max-w-[17px] rounded-t-[4px]",
                          weekIndex === 2
                            ? "bg-emerald-400"
                            : weekIndex < 2
                              ? "bg-emerald-400/25"
                              : "bg-emerald-400/15",
                        )}
                        style={{
                          height: `${Math.max(7, (value / max) * 60)}px`,
                          animationDelay: `${weekIndex * 45}ms`,
                        }}
                      />
                    </div>
                  ))}

                  <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span
                      className={cn(
                        "font-mono text-[8px] font-bold leading-none",
                        best === null ? "text-zinc-600" : "text-amber-300",
                      )}
                    >
                      {best === null ? "—" : formatLoad(best)}
                    </span>
                    <div
                      className={cn(
                        "w-full max-w-[17px] rounded-t-[4px]",
                        best === null
                          ? "border border-dashed border-zinc-700 bg-zinc-800/30"
                          : "animate-bar-grow bg-amber-400",
                      )}
                      style={
                        best === null
                          ? { height: "9px" }
                          : {
                              height: `${Math.max(7, (best / max) * 60)}px`,
                              animationDelay: "300ms",
                            }
                      }
                    />
                  </div>
                </div>

                <div className="mt-1.5 grid grid-cols-7 gap-1.5 text-center font-mono text-[8px] font-semibold uppercase tracking-[0.06em]">
                  {["W1", "W2", "W3", "W4", "W5", "W6"].map((week, index) => (
                    <span key={week} className={index === 2 ? "text-emerald-300" : "text-zinc-600"}>
                      {week}
                    </span>
                  ))}
                  <span className="text-amber-300">You</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 border-t border-white/[0.07] pt-3.5">
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Bodyweight markers
          </p>
          <div className="mt-2 space-y-2">
            {markers.map((marker) => {
              const best = bestRepsFor(marker.exerciseId, logs);
              const hit = best !== null && best >= marker.target;
              const exercise = MEMBER_EXERCISES.find((item) => item.id === marker.exerciseId);
              return (
                <div key={marker.exerciseId} className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-zinc-400">
                    <Dumbbell className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-semibold leading-tight text-zinc-200">
                      {marker.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[8px] text-zinc-500">
                      {exercise?.prefix} · {marker.code} · target {marker.targetLabel}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={cn(
                        "font-mono text-[11px] font-bold leading-tight",
                        best === null ? "text-zinc-600" : "text-zinc-100",
                      )}
                    >
                      {best === null ? "—" : `${formatLoad(best)} ${marker.unit}`}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em]",
                        hit ? "text-emerald-300" : "text-zinc-600",
                      )}
                    >
                      {hit ? "Target hit" : best === null ? "Open" : "Below target"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-white/[0.07] bg-zinc-900/55 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[23px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
            Recent breakthroughs
          </h2>
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
            This block
          </span>
        </div>
        <div className="mt-3 divide-y divide-white/[0.05]">
          {MEMBER_PBS.map((pb) => (
            <div key={pb.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-amber-400/10 text-amber-300">
                <Trophy className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-bold leading-tight text-zinc-100">
                  {pb.lift}
                </p>
                <p className="mt-0.5 truncate font-mono text-[8.5px] text-zinc-500">{pb.when}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-[11.5px] font-bold leading-tight text-white">{pb.value}</p>
                <p className="mt-0.5 font-mono text-[8.5px] font-semibold text-emerald-300">
                  {pb.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-3 flex items-start gap-3 rounded-2xl border border-emerald-400/15 bg-emerald-400/[0.05] p-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-400/15 font-display text-[15px] font-bold text-emerald-200">
          MH
        </span>
        <div>
          <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-emerald-300/80">
            Coach note · Mia Hartley
          </p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-300">
            “Depth is holding at 100 kg. Keep the brace and we&apos;ll chase 107.5 in Week 6.”
          </p>
        </div>
      </div>
    </div>
  );
}
