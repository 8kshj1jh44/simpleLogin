"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  BarChart3,
  BatteryFull,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Dumbbell,
  Flame,
  Lightbulb,
  Play,
  ShieldAlert,
  ShieldCheck,
  Signal,
  Timer,
  Trophy,
  Wifi,
} from "lucide-react";
import { HealthSheet, PreviewSheet } from "@/components/member/MemberSheets";
import { ProgressView } from "@/components/member/ProgressView";
import { RestTimerBar } from "@/components/member/RestTimerBar";
import {
  MEMBER_EXERCISES,
  MEMBER_PROFILE,
  MEMBER_SUPERSET_META,
  MEMBER_WARMUP,
  RPE_OPTIONS,
} from "@/lib/gym-data";
import type { MemberExercise, SetLog } from "@/lib/types";
import { cn, formatRest, parseFirstNumber } from "@/lib/utils";

type MemberTab = "session" | "progress";
type HealthState = "cleared" | "pending";

interface ToastState {
  id: number;
  tone: "emerald" | "amber";
  title: string;
  detail: string;
}

interface RestState {
  total: number;
  remaining: number;
  endsAt: number;
  nextLabel: string;
}

const TOTAL_SETS = MEMBER_EXERCISES.reduce((sum, exercise) => sum + exercise.target.sets, 0);
const SUPERSET_ORDER: Array<"A" | "B" | "C"> = ["A", "B", "C"];

function createInitialLogs(): Record<string, SetLog> {
  const initial: Record<string, SetLog> = {};
  for (const exercise of MEMBER_EXERCISES) {
    for (let index = 0; index < exercise.target.sets; index += 1) {
      initial[`${exercise.id}-${index}`] = {
        weight: "",
        reps: "",
        done: false,
        isPb: false,
      };
    }
  }
  return initial;
}

function computeIsPb(exercise: MemberExercise, weight: string, reps: string) {
  if (exercise.pb.type === "load") {
    const value = parseFirstNumber(weight);
    return value !== null && value > exercise.pb.value;
  }
  const value = parseFirstNumber(reps);
  return value !== null && value > exercise.pb.value;
}

function didHitTarget(exercise: MemberExercise, weight: string, reps: string) {
  const targetLoad = parseFirstNumber(exercise.target.weight);
  if (targetLoad !== null) {
    const actualLoad = parseFirstNumber(weight);
    return actualLoad !== null && actualLoad >= targetLoad;
  }
  const targetReps = parseFirstNumber(exercise.target.reps);
  const actualReps = parseFirstNumber(reps);
  return targetReps !== null && actualReps !== null && actualReps >= targetReps;
}

function nextLabelFor(exercise: MemberExercise, setIndex: number) {
  if (setIndex + 1 < exercise.target.sets) {
    return `${exercise.name} · set ${setIndex + 2}`;
  }
  const currentIndex = MEMBER_EXERCISES.findIndex((item) => item.id === exercise.id);
  const next = MEMBER_EXERCISES[currentIndex + 1];
  return next ? `${next.prefix} · ${next.name}` : "Session check-in";
}

function formatVolume(value: number) {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function ExerciseCard({
  exercise,
  logs,
  justLoggedKey,
  onLogTarget,
  onActualChange,
  onOpenPreview,
}: {
  exercise: MemberExercise;
  logs: Record<string, SetLog>;
  justLoggedKey: string | null;
  onLogTarget: (exercise: MemberExercise, setIndex: number) => void;
  onActualChange: (
    exercise: MemberExercise,
    setIndex: number,
    field: "weight" | "reps",
    value: string,
  ) => void;
  onOpenPreview: (exercise: MemberExercise) => void;
}) {
  const pbSets = Array.from({ length: exercise.target.sets }).filter(
    (_, index) => logs[`${exercise.id}-${index}`]?.isPb,
  ).length;

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-zinc-900/65 shadow-[0_18px_44px_-30px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-colors",
        pbSets > 0 ? "border-amber-400/25" : "border-white/[0.07]",
      )}
    >
      <div className="p-3.5">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.04em] text-zinc-200">
                {exercise.prefix} · {exercise.code}
              </span>
              <span className="rounded-md border border-white/[0.06] px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-[0.1em] text-zinc-500">
                {exercise.category}
              </span>
              {pbSets > 0 && (
                <span className="animate-pb-pop inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.08em] text-amber-300">
                  <Trophy className="h-2.5 w-2.5" />
                  {pbSets} PB{pbSets > 1 ? "s" : ""}
                </span>
              )}
            </div>
            <h3 className="mt-1.5 font-display text-[22px] font-semibold uppercase leading-[0.94] tracking-[-0.005em] text-white">
              {exercise.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => onOpenPreview(exercise)}
            className="group relative h-[62px] w-[72px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-zinc-800 text-left transition hover:border-emerald-400/40 active:scale-[0.97]"
            aria-label={`Watch ${exercise.name} technique preview`}
          >
            <Image
              src={exercise.image}
              alt=""
              fill
              sizes="144px"
              className="object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
            <span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-zinc-950 shadow-[0_8px_18px_-6px_rgba(0,0,0,0.9)] transition group-hover:scale-105">
                <Play className="ml-0.5 h-3 w-3 fill-current" />
              </span>
            </span>
            <span className="absolute inset-x-0 bottom-1 text-center font-mono text-[7px] font-bold uppercase tracking-[0.12em] text-white/85">
              Form · 0:12
            </span>
          </button>
        </div>

        <p className="mt-2.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed text-zinc-400">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" strokeWidth={2.2} />
          <span>{exercise.cue}</span>
        </p>

        <div className="mt-3 grid grid-cols-4 divide-x divide-white/[0.07] rounded-xl border border-white/[0.06] bg-zinc-950/50 py-2">
          <div className="px-2">
            <p className="metric-label">Sets</p>
            <p className="metric-value mt-0.5">{exercise.target.sets}</p>
          </div>
          <div className="px-2">
            <p className="metric-label">Reps</p>
            <p className="metric-value mt-0.5">{exercise.target.reps}</p>
          </div>
          <div className="px-2">
            <p className="metric-label">Load</p>
            <p className="metric-value mt-0.5">
              {exercise.target.weight}
              {exercise.target.weight !== "BW" && (
                <span className="ml-0.5 text-[9px] font-medium text-zinc-500">kg</span>
              )}
            </p>
          </div>
          <div className="px-2">
            <p className="metric-label">Rest</p>
            <p className="metric-value mt-0.5">
              {exercise.target.restSec}
              <span className="ml-0.5 text-[9px] font-medium text-zinc-500">s</span>
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/[0.06] bg-zinc-950/35 px-3 pb-3 pt-2.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-zinc-300">
            Set log
          </p>
          <p className="truncate font-mono text-[8.5px] text-zinc-500">Prev · {exercise.previous}</p>
        </div>

        <div className="mb-1 grid grid-cols-[18px_minmax(0,1fr)_48px_38px_86px] items-center gap-1.5 px-1.5 font-mono text-[7.5px] font-semibold uppercase tracking-[0.1em] text-zinc-600">
          <span>Set</span>
          <span>Target</span>
          <span className="text-center">Kg</span>
          <span className="text-center">Reps</span>
          <span className="text-center">Done</span>
        </div>

        <div className="space-y-1">
          {Array.from({ length: exercise.target.sets }).map((_, setIndex) => {
            const key = `${exercise.id}-${setIndex}`;
            const log: SetLog = logs[key] ?? { weight: "", reps: "", done: false, isPb: false };
            const hasActual = log.weight.trim() !== "" || log.reps.trim() !== "";
            const hitTarget = log.done && didHitTarget(exercise, log.weight, log.reps);
            const buttonLabel = log.done ? "Logged" : hasActual ? "Complete" : "Log target";

            return (
              <div
                key={key}
                className={cn(
                  "grid grid-cols-[18px_minmax(0,1fr)_48px_38px_86px] items-center gap-1.5 rounded-xl px-1.5 py-1.5 transition-colors",
                  log.done
                    ? log.isPb
                      ? "bg-amber-400/[0.055]"
                      : "bg-emerald-400/[0.045]"
                    : "hover:bg-white/[0.025]",
                  justLoggedKey === key && "animate-set-flash",
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[9px] font-semibold tabular-nums",
                    log.done ? "text-emerald-300" : "text-zinc-500",
                  )}
                >
                  {String(setIndex + 1).padStart(2, "0")}
                </span>

                <div className="min-w-0">
                  <p className="truncate font-mono text-[10.5px] font-semibold leading-tight text-zinc-200">
                    {exercise.target.weight}
                    {exercise.target.weight !== "BW" && (
                      <span className="ml-0.5 text-[8px] font-medium text-zinc-500">kg</span>
                    )}
                    <span className="mx-1 text-zinc-600">×</span>
                    {exercise.target.reps}
                  </p>
                  {log.done &&
                    (log.isPb ? (
                      <p className="animate-pb-pop mt-0.5 flex items-center gap-1 text-[7.5px] font-extrabold uppercase tracking-[0.08em] text-amber-300">
                        <Trophy className="h-2.5 w-2.5" />
                        New PB
                      </p>
                    ) : hitTarget ? (
                      <p className="mt-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-emerald-400">
                        Target hit
                      </p>
                    ) : (
                      <p className="mt-0.5 text-[7.5px] font-bold uppercase tracking-[0.08em] text-zinc-500">
                        Below target
                      </p>
                    ))}
                </div>

                <input
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={log.weight}
                  onChange={(event) =>
                    onActualChange(exercise, setIndex, "weight", event.target.value)
                  }
                  placeholder={exercise.target.weight === "BW" ? "BW" : "kg"}
                  aria-label={`Actual weight for ${exercise.name}, set ${setIndex + 1}`}
                  className={cn(
                    "h-8 w-full rounded-lg border bg-zinc-950/80 px-1 text-center font-mono text-[11px] font-semibold outline-none transition placeholder:text-zinc-700 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10",
                    log.done
                      ? "border-emerald-400/20 text-emerald-100"
                      : "border-white/[0.08] text-zinc-100",
                  )}
                />

                <input
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  value={log.reps}
                  onChange={(event) =>
                    onActualChange(exercise, setIndex, "reps", event.target.value)
                  }
                  placeholder={exercise.target.reps}
                  aria-label={`Actual reps for ${exercise.name}, set ${setIndex + 1}`}
                  className={cn(
                    "h-8 w-full rounded-lg border bg-zinc-950/80 px-1 text-center font-mono text-[11px] font-semibold outline-none transition placeholder:text-zinc-700 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10",
                    log.done
                      ? "border-emerald-400/20 text-emerald-100"
                      : "border-white/[0.08] text-zinc-100",
                  )}
                />

                <button
                  type="button"
                  onClick={() => onLogTarget(exercise, setIndex)}
                  aria-pressed={log.done}
                  aria-label={
                    log.done
                      ? `Mark ${exercise.name} set ${setIndex + 1} as not logged`
                      : `${buttonLabel} for ${exercise.name} set ${setIndex + 1}`
                  }
                  className={cn(
                    "inline-flex h-8 w-full items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1 text-[8px] font-extrabold uppercase tracking-[0.04em] transition active:scale-95",
                    log.done
                      ? "bg-emerald-400/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-400/20"
                      : "bg-emerald-400 text-zinc-950 shadow-[0_8px_18px_-10px_rgba(52,211,153,0.9)] hover:bg-emerald-300",
                  )}
                >
                  <Check className="h-3 w-3 shrink-0" strokeWidth={2.8} />
                  {buttonLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

export function MemberApp() {
  const [tab, setTab] = useState<MemberTab>("session");
  const [logs, setLogs] = useState<Record<string, SetLog>>(createInitialLogs);
  const [warmupDone, setWarmupDone] = useState<Record<string, boolean>>({});
  const [warmupOpen, setWarmupOpen] = useState(true);
  const [justLoggedKey, setJustLoggedKey] = useState<string | null>(null);
  const [rest, setRest] = useState<RestState | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const [health, setHealth] = useState<HealthState>("cleared");
  const [healthOpen, setHealthOpen] = useState(false);
  const [booked, setBooked] = useState(false);

  const [previewExercise, setPreviewExercise] = useState<MemberExercise | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const [rpe, setRpe] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const [feedbackError, setFeedbackError] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const toastTimer = useRef<number | null>(null);
  const flashTimer = useRef<number | null>(null);

  const showToast = useCallback((next: Omit<ToastState, "id">) => {
    setToast({ ...next, id: Date.now() });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
    };
  }, []);

  const restEndsAt = rest?.endsAt ?? null;

  useEffect(() => {
    if (restEndsAt === null) return;
    let finished = false;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((restEndsAt - Date.now()) / 1000));
      if (remaining <= 0) {
        if (finished) return;
        finished = true;
        setRest((previous) => (previous && previous.endsAt === restEndsAt ? null : previous));
        showToast({
          tone: "emerald",
          title: "Rest complete",
          detail: "Next set is ready when you are.",
        });
        return;
      }
      setRest((previous) =>
        previous && previous.remaining !== remaining ? { ...previous, remaining } : previous,
      );
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [restEndsAt, showToast]);

  const completedSets = Object.values(logs).filter((log) => log.done).length;
  const pbCount = Object.values(logs).filter((log) => log.done && log.isPb).length;
  const completionPct = TOTAL_SETS === 0 ? 0 : Math.round((completedSets / TOTAL_SETS) * 100);
  const volume = Object.values(logs).reduce((sum, log) => {
    if (!log.done) return sum;
    const weight = parseFirstNumber(log.weight);
    const reps = parseFirstNumber(log.reps);
    if (weight === null || reps === null) return sum;
    return sum + weight * reps;
  }, 0);
  const warmupComplete = MEMBER_WARMUP.filter((item) => warmupDone[item.id]).length;
  const isCleared = health === "cleared";

  const flashRow = (key: string) => {
    setJustLoggedKey(key);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setJustLoggedKey(null), 1100);
  };

  const handleLogTarget = (exercise: MemberExercise, setIndex: number) => {
    const key = `${exercise.id}-${setIndex}`;
    const log = logs[key];
    if (!log) return;

    if (log.done) {
      setLogs((previous) => ({
        ...previous,
        [key]: { ...previous[key], done: false, isPb: false },
      }));
      return;
    }

    const weight = log.weight.trim() !== "" ? log.weight.trim() : exercise.target.weight;
    const reps = log.reps.trim() !== "" ? log.reps.trim() : exercise.target.reps;
    const isPb = computeIsPb(exercise, weight, reps);

    setLogs((previous) => ({
      ...previous,
      [key]: { weight, reps, done: true, isPb },
    }));
    flashRow(key);

    setRest({
      total: exercise.target.restSec,
      remaining: exercise.target.restSec,
      endsAt: Date.now() + exercise.target.restSec * 1000,
      nextLabel: nextLabelFor(exercise, setIndex),
    });

    if (isPb) {
      showToast({
        tone: "amber",
        title: "New personal best",
        detail:
          exercise.pb.type === "load"
            ? `${weight} kg × ${reps} reps on ${exercise.name}`
            : `${reps} on ${exercise.name}`,
      });
    } else if (completedSets + 1 === TOTAL_SETS) {
      showToast({
        tone: "emerald",
        title: "All sets logged",
        detail: "Drop your RPE below to wrap the session.",
      });
    }
  };

  const handleActualChange = (
    exercise: MemberExercise,
    setIndex: number,
    field: "weight" | "reps",
    value: string,
  ) => {
    const key = `${exercise.id}-${setIndex}`;
    setLogs((previous) => {
      const log = previous[key];
      if (!log) return previous;
      const next: SetLog = { ...log, [field]: value };
      next.isPb = next.done ? computeIsPb(exercise, next.weight, next.reps) : false;
      return { ...previous, [key]: next };
    });
  };

  const handleAddTime = () => {
    setRest((previous) => {
      if (!previous) return previous;
      const remaining = previous.remaining + 15;
      return {
        ...previous,
        remaining,
        total: Math.max(previous.total, remaining),
        endsAt: previous.endsAt + 15000,
      };
    });
  };

  const handleHealthChange = (next: HealthState) => {
    setHealth(next);
    if (next === "pending") setBooked(false);
  };

  const handleBook = () => {
    if (health !== "cleared") return;
    setBooked(true);
    setHealthOpen(false);
    showToast({
      tone: "emerald",
      title: "Session booked",
      detail: "Thursday 18 Dec · 6:00 am with Coach Mia.",
    });
  };

  const handleOpenPreview = (exercise: MemberExercise) => {
    setPreviewExercise(exercise);
    setPreviewPlaying(false);
  };

  const handleClosePreview = () => {
    setPreviewExercise(null);
    setPreviewPlaying(false);
  };

  const switchTab = (next: MemberTab) => {
    setTab(next);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSaveFeedback = () => {
    if (rpe === null) {
      setFeedbackError(true);
      return;
    }
    setFeedbackError(false);
    setFeedbackSaved(true);
    const option = RPE_OPTIONS.find((item) => item.value === rpe);
    showToast({
      tone: "emerald",
      title: "Check-in saved",
      detail: `RPE ${rpe} · ${option?.label ?? "Logged"} — Coach Mia can see it.`,
    });
  };

  return (
    <section
      aria-label="Member app preview"
      className="relative h-[calc(100dvh-var(--topbar-h))] overflow-hidden md:flex md:h-auto md:min-h-[calc(100dvh-var(--topbar-h))] md:items-center md:overflow-visible md:py-5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden items-center justify-center overflow-hidden md:flex"
      >
        <span className="select-none whitespace-nowrap font-display text-[25vw] font-black uppercase leading-none tracking-[-0.04em] text-white/[0.022]">
          Week 03
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-0 md:px-6 xl:grid xl:grid-cols-[minmax(0,1fr)_394px_minmax(0,1fr)] xl:items-center xl:gap-8 xl:px-10">
        <aside className="hidden max-w-[330px] flex-col justify-center justify-self-end xl:flex">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Member view · live demo
          </div>
          <h2 className="mt-5 font-display text-[58px] font-bold uppercase leading-[0.88] tracking-[-0.02em] text-white">
            Every rep, <span className="text-emerald-400">right where</span> it happens.
          </h2>
          <p className="mt-5 max-w-[305px] text-[13px] leading-relaxed text-zinc-400">
            Alex is midway through Week 3, Day 2. Tap a set to log the target, start the rest
            timer and watch a PB land.
          </p>

          <ul className="mt-7 divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {[
              {
                title: "Log a target in one tap",
                detail: "Fills the actuals, completes the set and starts the rest countdown.",
              },
              {
                title: "Try a heavier number",
                detail: "Beat the PB threshold on any set to trigger a New PB badge.",
              },
              {
                title: "Preview a health hold",
                detail: "Switch the declaration to “Yes flagged” and watch booking lock.",
              },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-3 py-3.5">
                <span className="pt-0.5 font-mono text-[10px] font-bold text-emerald-400">
                  0{index + 1}
                </span>
                <div>
                  <p className="text-[12px] font-bold text-zinc-100">{step.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">{step.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-600">
            Mock member · Alex Rivera · {TOTAL_SETS} working sets
          </p>
        </aside>

        <div className="relative w-full justify-self-center md:w-[394px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-10 bottom-0 top-16 hidden rounded-[90px] bg-emerald-500/10 blur-3xl md:block"
          />
          <div
            className="relative flex h-[calc(100dvh-var(--topbar-h))] w-full flex-col overflow-hidden bg-[#080a09] md:h-[calc(100dvh-var(--topbar-h)-40px)] md:max-h-[860px] md:min-h-[680px] md:rounded-[44px] md:border-[7px] md:border-zinc-800 md:shadow-[0_50px_100px_-30px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.08),inset_0_0_0_1px_rgba(0,0,0,0.85)]"
          >
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-2.5 z-30 hidden h-[27px] w-[98px] -translate-x-1/2 rounded-full bg-black md:block"
            />

            <div
              aria-hidden="true"
              className="relative z-20 hidden shrink-0 items-center justify-between px-7 pb-2 pt-3.5 text-[11px] font-bold text-zinc-200 md:flex"
            >
              <span className="tabular-nums">6:42</span>
              <div className="flex items-center gap-1.5">
                <Signal className="h-3 w-3" strokeWidth={2.4} />
                <Wifi className="h-3 w-3" strokeWidth={2.4} />
                <BatteryFull className="h-4 w-4" strokeWidth={2.2} />
              </div>
            </div>

            <div
              ref={scrollRef}
              className="no-scrollbar relative flex-1 overflow-y-auto overscroll-contain"
            >
              {tab === "session" ? (
                <div className="animate-view-in px-4 pb-7 pt-4 md:pt-2">
                  <header className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-400">
                        Today&apos;s session · Wed 16 Dec
                      </p>
                      <h1 className="mt-1.5 font-display text-[36px] font-bold uppercase leading-[0.9] tracking-[-0.015em] text-white">
                        {MEMBER_PROFILE.name}
                      </h1>
                      <p className="mt-1.5 text-[11.5px] leading-snug text-zinc-400">
                        {MEMBER_PROFILE.block}{" "}
                        <span className="text-zinc-600">·</span>{" "}
                        <span className="font-bold text-zinc-100">{MEMBER_PROFILE.week}</span>
                      </p>
                    </div>
                    <div className="relative shrink-0">
                      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-emerald-300 to-emerald-600 font-display text-[19px] font-bold text-zinc-950 shadow-[0_12px_26px_-12px_rgba(52,211,153,0.8)]">
                        {MEMBER_PROFILE.initials}
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#080a09] bg-emerald-400" />
                    </div>
                  </header>

                  <button
                    type="button"
                    onClick={() => setHealthOpen(true)}
                    className={cn(
                      "mt-4 flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition active:scale-[0.99]",
                      isCleared
                        ? "border-emerald-400/20 bg-emerald-400/[0.065] hover:bg-emerald-400/[0.09]"
                        : "border-amber-400/30 bg-amber-400/[0.075] hover:bg-amber-400/[0.1]",
                    )}
                    aria-label="Open health declaration"
                  >
                    <span
                      className={cn(
                        "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                        isCleared
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-amber-400/15 text-amber-300",
                      )}
                    >
                      {isCleared ? (
                        <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={2.2} />
                      ) : (
                        <ShieldAlert className="h-[18px] w-[18px]" strokeWidth={2.2} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-bold leading-tight text-zinc-100">
                        Health Declaration
                      </span>
                      <span
                        className={cn(
                          "mt-0.5 block truncate text-[10.5px] font-medium",
                          isCleared ? "text-emerald-300/80" : "text-amber-200/90",
                        )}
                      >
                        {isCleared ? "Cleared — ready to train" : "Awaiting owner clearance"}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[8.5px] font-bold uppercase tracking-[0.1em]",
                        isCleared
                          ? "bg-emerald-400/15 text-emerald-300"
                          : "bg-amber-400/15 text-amber-300",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isCleared ? "bg-emerald-400" : "animate-pulse bg-amber-400",
                        )}
                      />
                      {isCleared ? "Cleared" : "Pending"}
                    </span>
                  </button>

                  <div className="mt-3 flex items-center gap-3 px-1">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-emerald-400 transition-[width] duration-500 ease-out"
                        style={{ width: `${completionPct}%` }}
                      />
                    </div>
                    <span className="shrink-0 font-mono text-[9px] font-semibold tabular-nums text-zinc-400">
                      {completedSets}/{TOTAL_SETS} sets
                    </span>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => setWarmupOpen((open) => !open)}
                      aria-expanded={warmupOpen}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                          <Flame className="h-4 w-4" strokeWidth={2.2} />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-[22px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
                            Warm-up &amp; Mobility
                          </span>
                          <span className="mt-1 block text-[10px] text-zinc-500">
                            8 min · Raise, mobilise, activate
                          </span>
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-[9px] font-semibold tabular-nums text-zinc-400">
                          {warmupComplete}/{MEMBER_WARMUP.length}
                        </span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 text-zinc-500 transition-transform duration-300",
                            warmupOpen && "rotate-180",
                          )}
                        />
                      </span>
                    </button>

                    {warmupOpen && (
                      <div className="animate-fade-in mt-2.5 divide-y divide-white/[0.05] overflow-hidden rounded-2xl border border-white/[0.07] bg-zinc-900/55">
                        {MEMBER_WARMUP.map((item) => {
                          const checked = Boolean(warmupDone[item.id]);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                setWarmupDone((previous) => ({
                                  ...previous,
                                  [item.id]: !previous[item.id],
                                }))
                              }
                              aria-pressed={checked}
                              className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-white/[0.025]"
                            >
                              <span
                                className={cn(
                                  "grid h-5 w-5 shrink-0 place-items-center rounded-md border transition",
                                  checked
                                    ? "border-emerald-400 bg-emerald-400 text-zinc-950"
                                    : "border-white/15 bg-white/[0.02] text-transparent",
                                )}
                              >
                                <Check className="h-3 w-3" strokeWidth={3} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-baseline justify-between gap-2">
                                  <span
                                    className={cn(
                                      "truncate text-[11.5px] font-bold transition-colors",
                                      checked
                                        ? "text-zinc-500 line-through decoration-zinc-600"
                                        : "text-zinc-100",
                                    )}
                                  >
                                    {item.title}
                                  </span>
                                  <span className="shrink-0 font-mono text-[8px] font-semibold text-zinc-500">
                                    {item.prescription}
                                  </span>
                                </span>
                                <span className="mt-0.5 block truncate text-[9.5px] text-zinc-500">
                                  <span className="mr-1 font-mono text-[8px] text-zinc-600">
                                    {item.code}
                                  </span>
                                  {item.detail}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {SUPERSET_ORDER.map((supersetKey) => {
                    const exercises = MEMBER_EXERCISES.filter(
                      (exercise) => exercise.superset === supersetKey,
                    );
                    const meta = MEMBER_SUPERSET_META[supersetKey];
                    const grouped = exercises.length > 1;

                    return (
                      <section key={supersetKey} className="mt-5">
                        <div className="mb-2.5 flex items-end justify-between gap-2">
                          <div>
                            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                              {meta.kicker}
                            </p>
                            <h2 className="mt-1 font-display text-[24px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
                              {meta.title}
                            </h2>
                          </div>
                          <span className="pb-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                            {meta.meta}
                          </span>
                        </div>

                        {grouped ? (
                          <div className="relative pl-3">
                            <span
                              aria-hidden="true"
                              className="absolute bottom-2 left-0 top-2 w-[2px] rounded-full bg-linear-to-b from-emerald-400 via-emerald-400/60 to-emerald-400/15"
                            />
                            <div className="space-y-3">
                              {exercises.map((exercise) => (
                                <ExerciseCard
                                  key={exercise.id}
                                  exercise={exercise}
                                  logs={logs}
                                  justLoggedKey={justLoggedKey}
                                  onLogTarget={handleLogTarget}
                                  onActualChange={handleActualChange}
                                  onOpenPreview={handleOpenPreview}
                                />
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {exercises.map((exercise) => (
                              <ExerciseCard
                                key={exercise.id}
                                exercise={exercise}
                                logs={logs}
                                justLoggedKey={justLoggedKey}
                                onLogTarget={handleLogTarget}
                                onActualChange={handleActualChange}
                                onOpenPreview={handleOpenPreview}
                              />
                            ))}
                          </div>
                        )}
                      </section>
                    );
                  })}

                  <section className="mt-5 overflow-hidden rounded-2xl border border-white/[0.07] bg-zinc-900/65">
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-400">
                            End-of-session check-in
                          </p>
                          <h2 className="mt-1 font-display text-[26px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
                            How did that feel?
                          </h2>
                        </div>
                        {feedbackSaved && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/12 px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.08em] text-emerald-300">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            Saved
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
                        Session RPE helps Mia tune next week&apos;s loads.
                      </p>

                      <div className="mt-3 grid grid-cols-5 gap-1.5">
                        {RPE_OPTIONS.map((option) => {
                          const selected = rpe === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                setRpe(option.value);
                                setFeedbackSaved(false);
                                setFeedbackError(false);
                              }}
                              className={cn(
                                "flex h-[52px] flex-col items-center justify-center rounded-xl border transition active:scale-95",
                                selected
                                  ? "border-emerald-400 bg-emerald-400 text-zinc-950 shadow-[0_10px_22px_-12px_rgba(52,211,153,0.95)]"
                                  : "border-white/[0.07] bg-zinc-950/50 text-zinc-300 hover:border-white/15 hover:bg-white/[0.04]",
                              )}
                            >
                              <span className="font-mono text-[14px] font-bold leading-none">
                                {option.value}
                              </span>
                              <span
                                className={cn(
                                  "mt-1 text-[8px] font-bold uppercase leading-none tracking-[0.02em]",
                                  selected ? "text-zinc-900" : "text-zinc-500",
                                )}
                              >
                                {option.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-[10px] text-zinc-500">
                        {rpe
                          ? RPE_OPTIONS.find((option) => option.value === rpe)?.hint
                          : "Pick from 1 (easy) to 5 (max effort)."}
                      </p>

                      <label
                        htmlFor="session-note"
                        className="mt-3.5 block font-mono text-[8.5px] font-semibold uppercase tracking-[0.14em] text-zinc-500"
                      >
                        Quick note for your coach
                      </label>
                      <textarea
                        id="session-note"
                        rows={2}
                        value={note}
                        onChange={(event) => {
                          setNote(event.target.value);
                          setFeedbackSaved(false);
                        }}
                        placeholder="Felt strong on squats; left hip a little tight."
                        className="field-dark mt-1.5 resize-none px-3 py-2.5 text-[11.5px] leading-relaxed"
                      />

                      {feedbackError && (
                        <p className="mt-1.5 text-[10px] font-semibold text-amber-300" role="alert">
                          Pick an RPE before saving your check-in.
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleSaveFeedback}
                        disabled={feedbackSaved}
                        className={cn(
                          "mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[11px] font-extrabold uppercase tracking-[0.08em] transition",
                          feedbackSaved
                            ? "bg-emerald-400/12 text-emerald-300 ring-1 ring-inset ring-emerald-400/25"
                            : "bg-emerald-400 text-zinc-950 hover:bg-emerald-300 active:scale-[0.98]",
                        )}
                      >
                        {feedbackSaved ? (
                          <>
                            <Check className="h-4 w-4" strokeWidth={2.6} />
                            Check-in saved
                          </>
                        ) : (
                          <>
                            Save check-in
                            <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
                          </>
                        )}
                      </button>
                    </div>
                  </section>

                  <p className="mt-4 text-center font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-zinc-600">
                    Session 2 of 4 · {MEMBER_PROFILE.block}
                  </p>
                </div>
              ) : (
                <ProgressView logs={logs} onBackToSession={() => switchTab("session")} />
              )}
            </div>

            {rest && tab === "session" && (
              <RestTimerBar
                remaining={rest.remaining}
                total={rest.total}
                nextLabel={rest.nextLabel}
                onAddTime={handleAddTime}
                onSkip={() => setRest(null)}
              />
            )}

            <nav
              aria-label="Member app sections"
              className="relative z-20 shrink-0 border-t border-white/[0.07] bg-[#080a09]/95 px-3 pb-2 pt-1.5 backdrop-blur"
            >
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => switchTab("session")}
                  aria-current={tab === "session" ? "page" : undefined}
                  className={cn(
                    "relative flex h-11 flex-col items-center justify-center gap-1 rounded-xl text-[8.5px] font-bold uppercase tracking-[0.14em] transition",
                    tab === "session"
                      ? "bg-emerald-400/10 text-emerald-300"
                      : "text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-300",
                  )}
                >
                  {tab === "session" && (
                    <span className="absolute top-0 h-[2px] w-7 rounded-full bg-emerald-400" />
                  )}
                  <Dumbbell className="h-4 w-4" strokeWidth={2.2} />
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => switchTab("progress")}
                  aria-current={tab === "progress" ? "page" : undefined}
                  className={cn(
                    "relative flex h-11 flex-col items-center justify-center gap-1 rounded-xl text-[8.5px] font-bold uppercase tracking-[0.14em] transition",
                    tab === "progress"
                      ? "bg-emerald-400/10 text-emerald-300"
                      : "text-zinc-500 hover:bg-white/[0.03] hover:text-zinc-300",
                  )}
                >
                  {tab === "progress" && (
                    <span className="absolute top-0 h-[2px] w-7 rounded-full bg-emerald-400" />
                  )}
                  <BarChart3 className="h-4 w-4" strokeWidth={2.2} />
                  Progress
                </button>
              </div>
            </nav>

            {toast && (
              <div
                key={toast.id}
                className="animate-toast-in pointer-events-none absolute inset-x-3 top-3 z-[60] md:top-11"
                role="status"
                aria-live="polite"
              >
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-3.5 py-3 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.95)] backdrop-blur-xl",
                    toast.tone === "amber"
                      ? "border-amber-400/30 bg-[#1b1508]/95"
                      : "border-emerald-400/25 bg-[#0b1712]/95",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                      toast.tone === "amber"
                        ? "bg-amber-400/15 text-amber-300"
                        : "bg-emerald-400/15 text-emerald-300",
                    )}
                  >
                    {toast.tone === "amber" ? (
                      <Trophy className="h-4 w-4" strokeWidth={2.2} />
                    ) : (
                      <CircleCheck className="h-4 w-4" strokeWidth={2.2} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-bold leading-tight text-white">{toast.title}</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-zinc-400">{toast.detail}</p>
                  </div>
                </div>
              </div>
            )}

            {healthOpen && (
              <HealthSheet
                health={health}
                booked={booked}
                onHealthChange={handleHealthChange}
                onBook={handleBook}
                onClose={() => setHealthOpen(false)}
              />
            )}

            {previewExercise && (
              <PreviewSheet
                exercise={previewExercise}
                playing={previewPlaying}
                onTogglePlay={() => setPreviewPlaying((playing) => !playing)}
                onClose={handleClosePreview}
              />
            )}
          </div>
        </div>

        <aside className="hidden w-[300px] flex-col justify-center justify-self-start xl:flex">
          <div className="rounded-2xl border border-white/[0.07] bg-zinc-900/55 p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Live session pulse
              </p>
              <span className="flex items-center gap-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-emerald-300">
                <span className="animate-soft-pulse h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Synced
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div>
                <p className="font-display text-[64px] font-bold leading-[0.82] tracking-[-0.02em] text-white">
                  {completionPct}
                  <span className="text-[26px] text-emerald-400">%</span>
                </p>
                <p className="mt-2 text-[11px] text-zinc-500">session complete</p>
              </div>
              <div className="pb-0.5 text-right">
                <p className="font-mono text-[24px] font-bold leading-none tabular-nums text-white">
                  {completedSets}
                  <span className="text-[13px] text-zinc-600">/{TOTAL_SETS}</span>
                </p>
                <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                  sets logged
                </p>
              </div>
            </div>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-emerald-400 transition-[width] duration-500 ease-out"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06]">
              <div className="bg-[#0b0e0c] px-3.5 py-3">
                <dt className="metric-label">Volume</dt>
                <dd className="mt-1.5 font-display text-[27px] font-semibold leading-none text-white">
                  {formatVolume(volume)}
                  <span className="ml-1 font-sans text-[10px] font-semibold text-zinc-500">kg</span>
                </dd>
              </div>
              <div className="bg-[#0b0e0c] px-3.5 py-3">
                <dt className="metric-label">New PBs</dt>
                <dd className="mt-1.5 font-display text-[27px] font-semibold leading-none text-amber-300">
                  {pbCount}
                  <span className="ml-1 font-sans text-[10px] font-semibold text-zinc-500">
                    this session
                  </span>
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-zinc-950/50 px-3.5 py-3">
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-lg",
                  rest ? "bg-emerald-400/12 text-emerald-300" : "bg-white/[0.04] text-zinc-400",
                )}
              >
                {rest ? (
                  <Timer className="h-4 w-4" strokeWidth={2.2} />
                ) : (
                  <Dumbbell className="h-4 w-4" strokeWidth={2.2} />
                )}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
                  {rest ? "Resting now" : "Rest status"}
                </p>
                <p className="mt-0.5 truncate text-[12px] font-bold text-zinc-100">
                  {rest
                    ? `${formatRest(rest.remaining)} remaining`
                    : completedSets === 0
                      ? "Ready for set one"
                      : "Ready when you are"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-zinc-950/35 px-4 py-3.5">
            <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" strokeWidth={2.2} />
            <p className="text-[11px] leading-relaxed text-zinc-500">
              <span className="font-semibold text-zinc-300">PB thresholds:</span> Squat 97.5 kg ·
              Box Jump 4 reps · Hip Thrust 82.5 kg. Beat one to trigger the badge.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
