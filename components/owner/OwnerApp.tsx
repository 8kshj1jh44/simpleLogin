"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  CircleCheck,
  Dumbbell,
  FileText,
  Flame,
  Info,
  Layers,
  Link2,
  Plus,
  Search,
  Sparkles,
  Unlink,
  Users,
  X,
} from "lucide-react";
import { AssignDrawer } from "@/components/owner/AssignDrawer";
import { PdfImportModal } from "@/components/owner/PdfImportModal";
import {
  ASSIGNED_MEMBERS,
  EXERCISE_LIBRARY,
  LIBRARY_CATEGORIES,
  WEEK_NAMES,
  WEEK_PHASES,
  createInitialSessions,
  defaultWeeksForCategory,
} from "@/lib/gym-data";
import type {
  ExerciseCategory,
  LibraryExercise,
  Prescription,
  ProgrammeRow,
  ProgrammeSession,
} from "@/lib/types";
import { clamp, cn, formatLoad, parseFirstNumber } from "@/lib/utils";

type OwnerToastTone = "emerald" | "amber" | "zinc";

interface OwnerToast {
  id: number;
  tone: OwnerToastTone;
  title: string;
  detail?: string;
}

interface OwnerTimers {
  toast: number | null;
  pulse: number | null;
  newRow: number | null;
}

const GRID_COLS = "grid-cols-[minmax(170px,1.05fr)_repeat(6,minmax(146px,1fr))]";

const CATEGORY_DOT: Record<ExerciseCategory, string> = {
  Strength: "bg-emerald-400",
  Power: "bg-amber-400",
  Core: "bg-zinc-300",
  Mobility: "bg-emerald-400/50",
  Conditioning: "bg-amber-400/60",
};

const TOAST_STYLES: Record<
  OwnerToastTone,
  { panel: string; iconWrap: string }
> = {
  emerald: {
    panel: "border-emerald-400/25 bg-[#0b1712]/95",
    iconWrap: "bg-emerald-400/15 text-emerald-300",
  },
  amber: {
    panel: "border-amber-400/30 bg-[#1b1508]/95",
    iconWrap: "bg-amber-400/15 text-amber-300",
  },
  zinc: {
    panel: "border-white/[0.1] bg-[#111412]/95",
    iconWrap: "bg-white/[0.06] text-zinc-300",
  },
};

function withField(
  prescription: Prescription,
  field: keyof Prescription,
  raw: string,
): Prescription {
  if (field === "sets") {
    return { ...prescription, sets: clamp(Math.round(Number(raw) || 0), 1, 20) };
  }
  if (field === "rest") {
    return { ...prescription, rest: clamp(Math.round(Number(raw) || 0), 0, 900) };
  }
  if (field === "reps") {
    return { ...prescription, reps: raw };
  }
  return { ...prescription, load: raw };
}

function buildSupersetTags(mainRows: ProgrammeRow[]) {
  const groups = new Map<string, { letter: string; ids: string[] }>();
  mainRows.forEach((row) => {
    if (!row.supersetId) return;
    const existing = groups.get(row.supersetId);
    if (existing) {
      existing.ids.push(row.id);
    } else {
      groups.set(row.supersetId, {
        letter: String.fromCharCode(65 + groups.size),
        ids: [row.id],
      });
    }
  });

  const tags = new Map<string, string>();
  groups.forEach((group) => {
    group.ids.forEach((id, index) => {
      tags.set(id, `${group.letter}${index + 1}`);
    });
  });
  return tags;
}

function PrescriptionInput({
  label,
  value,
  onChange,
  onFocus,
  type = "text",
  inputMode,
  ariaLabel,
}: {
  label: string;
  value: string | number;
  onChange: (raw: string) => void;
  onFocus?: () => void;
  type?: "text" | "number";
  inputMode?: "decimal" | "text" | "numeric";
  ariaLabel: string;
}) {
  return (
    <label className="flex h-8 min-w-0 items-center gap-0 rounded-lg border border-white/[0.07] bg-zinc-950/70 px-1 transition hover:border-white/[0.14] focus-within:border-emerald-400/60 focus-within:bg-zinc-950 focus-within:ring-2 focus-within:ring-emerald-400/10">
      <span className="shrink-0 font-mono text-[6.5px] font-bold uppercase tracking-[0.08em] text-zinc-600">
        {label}
      </span>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        aria-label={ariaLabel}
        className="h-full min-w-0 flex-1 bg-transparent p-0 text-right font-mono text-[10px] font-semibold text-zinc-100 outline-none"
      />
    </label>
  );
}

export function OwnerApp() {
  const [sessions, setSessions] = useState<ProgrammeSession[]>(createInitialSessions);
  const [activeSessionId, setActiveSessionId] = useState("lower");
  const [libraryQuery, setLibraryQuery] = useState("");
  const [libraryCategory, setLibraryCategory] = useState<"All" | ExerciseCategory>("All");

  const [activeRowId, setActiveRowId] = useState<string | null>(null);
  const [pulseRowId, setPulseRowId] = useState<string | null>(null);
  const [newRowId, setNewRowId] = useState<string | null>(null);
  const [linkSourceId, setLinkSourceId] = useState<string | null>(null);

  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfMappedCode, setPdfMappedCode] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [toast, setToast] = useState<OwnerToast | null>(null);
  const timers = useRef<OwnerTimers>({ toast: null, pulse: null, newRow: null });
  const idSequence = useRef(0);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      if (activeTimers.toast) window.clearTimeout(activeTimers.toast);
      if (activeTimers.pulse) window.clearTimeout(activeTimers.pulse);
      if (activeTimers.newRow) window.clearTimeout(activeTimers.newRow);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (pdfOpen) setPdfOpen(false);
      if (drawerOpen) setDrawerOpen(false);
      if (linkSourceId) setLinkSourceId(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pdfOpen, drawerOpen, linkSourceId]);

  const activeSession = sessions.find((session) => session.id === activeSessionId) ?? sessions[0];
  const warmupRows = activeSession.rows.filter((row) => row.section === "warmup");
  const mainRows = activeSession.rows.filter((row) => row.section === "main");
  const supersetTags = buildSupersetTags(mainRows);
  const activeRow = activeSession.rows.find((row) => row.id === activeRowId) ?? null;
  const linkSourceRow = linkSourceId
    ? (activeSession.rows.find((row) => row.id === linkSourceId) ?? null)
    : null;
  const activeSessionCodes = new Set(activeSession.rows.map((row) => row.code));

  const week3WorkingSets = mainRows.reduce((sum, row) => sum + (row.weeks[2]?.sets ?? 0), 0);
  const supersetCount = new Set(
    mainRows.map((row) => row.supersetId).filter((value): value is string => Boolean(value)),
  ).size;
  const unpairedMainCount = mainRows.filter((row) => !row.supersetId).length;
  const activeBaseLoad = activeRow ? parseFirstNumber(activeRow.weeks[0].load) : null;

  const filteredLibrary = EXERCISE_LIBRARY.filter((exercise) => {
    const matchesCategory =
      libraryCategory === "All" || exercise.category === libraryCategory;
    const normalized = libraryQuery.trim().toLowerCase();
    const matchesQuery =
      normalized === "" ||
      `${exercise.code} ${exercise.name} ${exercise.category} ${exercise.keywords}`
        .toLowerCase()
        .includes(normalized);
    return matchesCategory && matchesQuery;
  });

  const showToast = (next: Omit<OwnerToast, "id">) => {
    idSequence.current += 1;
    setToast({ ...next, id: idSequence.current });
    if (timers.current.toast) window.clearTimeout(timers.current.toast);
    timers.current.toast = window.setTimeout(() => setToast(null), 3400);
  };

  const selectSession = (sessionId: string) => {
    setActiveSessionId(sessionId);
    setActiveRowId(null);
    setLinkSourceId(null);
    setPulseRowId(null);
  };

  const updateCell = (
    rowId: string,
    weekIndex: number,
    field: keyof Prescription,
    raw: string,
  ) => {
    setSessions((previous) =>
      previous.map((session) => {
        if (session.id !== activeSession.id) return session;
        return {
          ...session,
          rows: session.rows.map((row) => {
            if (row.id !== rowId) return row;
            return {
              ...row,
              weeks: row.weeks.map((week, index) =>
                index === weekIndex ? withField(week, field, raw) : week,
              ),
            };
          }),
        };
      }),
    );
  };

  const propagateProgression = (rowId: string) => {
    const row = activeSession.rows.find((item) => item.id === rowId);
    if (!row) return;
    const base = parseFirstNumber(row.weeks[0].load);
    if (base === null) return;

    setSessions((previous) =>
      previous.map((session) => {
        if (session.id !== activeSession.id) return session;
        return {
          ...session,
          rows: session.rows.map((item) => {
            if (item.id !== rowId) return item;
            const first = item.weeks[0];
            return {
              ...item,
              weeks: item.weeks.map((week, index) =>
                index === 0
                  ? week
                  : {
                      sets: first.sets,
                      reps: first.reps,
                      load: formatLoad(base + 2.5 * index),
                      rest: first.rest,
                    },
              ),
            };
          }),
        };
      }),
    );

    setPulseRowId(rowId);
    if (timers.current.pulse) window.clearTimeout(timers.current.pulse);
    timers.current.pulse = window.setTimeout(() => setPulseRowId(null), 1900);

    showToast({
      tone: "amber",
      title: "Progression applied",
      detail: `Weeks 2–6 rebuilt from Week 1 · +2.5 kg per week from ${formatLoad(base)} kg.`,
    });
  };

  const handleLinkClick = (row: ProgrammeRow) => {
    if (row.section !== "main") return;

    if (linkSourceId === null) {
      if (row.supersetId) {
        const groupId = row.supersetId;
        setSessions((previous) =>
          previous.map((session) => {
            if (session.id !== activeSession.id) return session;
            return {
              ...session,
              rows: session.rows.map((item) =>
                item.supersetId === groupId ? { ...item, supersetId: undefined } : item,
              ),
            };
          }),
        );
        showToast({
          tone: "zinc",
          title: "Superset split",
          detail: `${row.code} ${row.name} is now a standalone main lift.`,
        });
        return;
      }
      setLinkSourceId(row.id);
      return;
    }

    if (linkSourceId === row.id) {
      setLinkSourceId(null);
      return;
    }

    const sourceId = linkSourceId;
    const sourceRow = linkSourceRow;
    const newGroupId = `ss-${row.id}-${sourceId}`;

    setSessions((previous) =>
      previous.map((session) => {
        if (session.id !== activeSession.id) return session;
        const source = session.rows.find((item) => item.id === sourceId);
        const target = session.rows.find((item) => item.id === row.id);
        if (!source || !target || source.section !== "main" || target.section !== "main") {
          return session;
        }

        const warmups = session.rows.filter((item) => item.section === "warmup");
        const main = session.rows.filter((item) => item.section === "main");
        const sourceIndex = main.findIndex((item) => item.id === source.id);
        const targetIndex = main.findIndex((item) => item.id === target.id);
        const insertAt = Math.min(sourceIndex, targetIndex);

        const affectedGroups = new Set(
          [source.supersetId, target.supersetId].filter((value): value is string => Boolean(value)),
        );
        const cleaned = main.map((item) =>
          item.supersetId && affectedGroups.has(item.supersetId)
            ? { ...item, supersetId: undefined }
            : item,
        );

        const beforeCount = main
          .slice(0, insertAt)
          .filter((item) => item.id !== source.id && item.id !== target.id).length;
        const cleanedSource = cleaned.find((item) => item.id === source.id) ?? source;
        const cleanedTarget = cleaned.find((item) => item.id === target.id) ?? target;
        const withoutPair = cleaned.filter(
          (item) => item.id !== source.id && item.id !== target.id,
        );

        withoutPair.splice(
          beforeCount,
          0,
          { ...cleanedSource, supersetId: newGroupId },
          { ...cleanedTarget, supersetId: newGroupId },
        );

        return { ...session, rows: [...warmups, ...withoutPair] };
      }),
    );

    setLinkSourceId(null);
    showToast({
      tone: "emerald",
      title: "Superset linked",
      detail: `${sourceRow ? `${sourceRow.code} ${sourceRow.name}` : "Selected exercise"} + ${row.code} ${row.name} now share a bracket.`,
    });
  };

  const addLibraryExercise = (
    exercise: LibraryExercise,
    options?: { targetSessionId?: string; silent?: boolean },
  ) => {
    const targetSessionId = options?.targetSessionId ?? activeSessionId;
    const targetSession = sessions.find((session) => session.id === targetSessionId);
    if (!targetSession) return null;

    if (targetSession.rows.some((row) => row.code === exercise.code)) {
      if (options?.targetSessionId) {
        selectSession(targetSessionId);
      }
      return null;
    }

    idSequence.current += 1;
    const newRow: ProgrammeRow = {
      id: `row-lib-${exercise.code.toLowerCase()}-${idSequence.current}`,
      code: exercise.code,
      name: exercise.name,
      category: exercise.category,
      section: exercise.category === "Mobility" ? "warmup" : "main",
      weeks: defaultWeeksForCategory(exercise.category),
    };

    setSessions((previous) =>
      previous.map((session) =>
        session.id === targetSessionId
          ? { ...session, rows: [...session.rows, newRow] }
          : session,
      ),
    );

    if (options?.targetSessionId) {
      selectSession(targetSessionId);
    }

    setNewRowId(newRow.id);
    if (timers.current.newRow) window.clearTimeout(timers.current.newRow);
    timers.current.newRow = window.setTimeout(() => setNewRowId(null), 2000);

    if (!options?.silent) {
      showToast({
        tone: "emerald",
        title:
          exercise.category === "Mobility" ? "Added to warm-up" : "Added to main block",
        detail: `${exercise.code} ${exercise.name} → ${targetSession.name}. Set the Week 1 dose, then progress it.`,
      });
    }

    return newRow;
  };

  const openPdfImport = () => {
    setPdfMappedCode(null);
    setPdfOpen(true);
  };

  const handleSavePdf = () => {
    if (!pdfMappedCode) return;
    const target = EXERCISE_LIBRARY.find((exercise) => exercise.code === pdfMappedCode);
    if (!target) return;
    const newRow = addLibraryExercise(target, { targetSessionId: "lower", silent: true });
    setPdfOpen(false);
    setPdfMappedCode(null);
    showToast({
      tone: "emerald",
      title: "PDF import saved",
      detail: newRow
        ? `${target.code} ${target.name} added to Session 1 · Lower Body.`
        : `${target.code} ${target.name} is already in Session 1 · Lower Body — no duplicate added.`,
    });
  };

  const renderRow = (row: ProgrammeRow, supersetTag: string | undefined) => {
    const isSupersetRow = row.section === "main" && Boolean(row.supersetId);
    const isLinkSource = linkSourceId === row.id;
    const linkMode = Boolean(linkSourceRow);
    const isFirstOfSuperset = Boolean(supersetTag?.endsWith("1"));
    const isLastOfSuperset = Boolean(supersetTag?.endsWith("2"));

    let linkTitle = "Link as a superset";
    if (isLinkSource) linkTitle = "Cancel linking";
    else if (linkMode) linkTitle = `Pair with ${linkSourceRow?.code ?? "selected exercise"} as a superset`;
    else if (row.supersetId) linkTitle = "Unlink superset";

    return (
      <div
        key={row.id}
        className={cn(
          "relative grid border-b border-white/[0.055] transition-colors",
          GRID_COLS,
          isSupersetRow && "bg-emerald-400/[0.022]",
          newRowId === row.id && "animate-row-flash",
          linkMode && row.section === "main" && !isLinkSource && "hover:bg-emerald-400/[0.035]",
        )}
      >
        {isSupersetRow && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute bottom-0 left-0 top-0 z-10 w-[2px] bg-emerald-400/85",
              isFirstOfSuperset && "rounded-t-full",
              isLastOfSuperset && "rounded-b-full",
            )}
          />
        )}

        <div className="min-w-0 border-r border-white/[0.055] px-3 py-2.5 pl-4">
          <div className="flex items-center gap-1.5">
            {supersetTag && (
              <span className="inline-flex h-[18px] items-center rounded-md bg-emerald-400/15 px-1.5 font-mono text-[9px] font-bold text-emerald-300">
                {supersetTag}
              </span>
            )}
            <span
              className={cn(
                "font-mono text-[8.5px] font-semibold tracking-[0.04em]",
                supersetTag
                  ? "text-zinc-500"
                  : "inline-flex h-[18px] items-center rounded-md bg-white/[0.05] px-1.5 text-zinc-300",
              )}
            >
              {row.code}
            </span>
            {row.section === "main" && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleLinkClick(row);
                }}
                title={linkTitle}
                aria-label={`${linkTitle}: ${row.code} ${row.name}`}
                className={cn(
                  "ml-auto grid h-6 w-6 shrink-0 place-items-center rounded-md border transition active:scale-95",
                  isLinkSource
                    ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                    : linkMode
                      ? "border-emerald-400/35 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/25"
                      : row.supersetId
                        ? "border-emerald-400/20 bg-emerald-400/[0.06] text-emerald-300/80 hover:border-emerald-400/40 hover:text-emerald-200"
                        : "border-white/[0.07] bg-white/[0.025] text-zinc-500 hover:border-white/20 hover:bg-white/[0.06] hover:text-zinc-100",
                )}
              >
                {isLinkSource ? (
                  <X className="h-3 w-3" strokeWidth={2.4} />
                ) : linkMode ? (
                  <Link2 className="h-3 w-3" strokeWidth={2.2} />
                ) : row.supersetId ? (
                  <Unlink className="h-3 w-3" strokeWidth={2.2} />
                ) : (
                  <Link2 className="h-3 w-3" strokeWidth={2.2} />
                )}
              </button>
            )}
          </div>
          <p className="mt-1 line-clamp-2 text-[11.5px] font-semibold leading-[1.2] text-zinc-100">
            {row.name}
          </p>
          <p className="mt-0.5 text-[9px] text-zinc-500">{row.category}</p>
        </div>

        {row.weeks.map((prescription, weekIndex) => {
          const isCurrentWeek = weekIndex === 2;
          const isSourceWeek = weekIndex === 0;
          const isActiveSource = isSourceWeek && activeRowId === row.id;
          const shouldPulse = pulseRowId === row.id && weekIndex > 0;

          return (
            <div
              key={weekIndex}
              className={cn(
                "border-r border-white/[0.055] p-1.5 last:border-r-0",
                isCurrentWeek && "bg-emerald-400/[0.035]",
                isActiveSource && "bg-amber-400/[0.04]",
                shouldPulse && "animate-row-flash",
              )}
            >
              <div className="grid grid-cols-2 gap-x-1.5 gap-y-1">
                <PrescriptionInput
                  label="Sets"
                  type="number"
                  inputMode="numeric"
                  value={prescription.sets}
                  onChange={(raw) => updateCell(row.id, weekIndex, "sets", raw)}
                  onFocus={isSourceWeek ? () => setActiveRowId(row.id) : undefined}
                  ariaLabel={`${row.name}, week ${weekIndex + 1} sets`}
                />
                <PrescriptionInput
                  label="Reps"
                  value={prescription.reps}
                  onChange={(raw) => updateCell(row.id, weekIndex, "reps", raw)}
                  onFocus={isSourceWeek ? () => setActiveRowId(row.id) : undefined}
                  ariaLabel={`${row.name}, week ${weekIndex + 1} reps`}
                />
                <PrescriptionInput
                  label="Load"
                  inputMode="decimal"
                  value={prescription.load}
                  onChange={(raw) => updateCell(row.id, weekIndex, "load", raw)}
                  onFocus={isSourceWeek ? () => setActiveRowId(row.id) : undefined}
                  ariaLabel={`${row.name}, week ${weekIndex + 1} load in kilograms or bodyweight`}
                />
                <PrescriptionInput
                  label="Rest"
                  type="number"
                  inputMode="numeric"
                  value={prescription.rest}
                  onChange={(raw) => updateCell(row.id, weekIndex, "rest", raw)}
                  onFocus={isSourceWeek ? () => setActiveRowId(row.id) : undefined}
                  ariaLabel={`${row.name}, week ${weekIndex + 1} rest in seconds`}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const toastIcon =
    toast?.tone === "amber" ? (
      <Sparkles className="h-4 w-4" strokeWidth={2.2} />
    ) : toast?.tone === "zinc" ? (
      <Layers className="h-4 w-4" strokeWidth={2.1} />
    ) : (
      <CircleCheck className="h-4 w-4" strokeWidth={2.2} />
    );

  return (
    <section aria-label="Owner programme builder" className="relative">
      <div className="mx-auto max-w-[1600px] px-4 pb-12 pt-5 md:px-6 md:pt-6">
        <div className="animate-view-in">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between xl:gap-8">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-2 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                <span>Programme builder</span>
                <ChevronRight className="h-3 w-3 text-zinc-700" />
                <span className="text-emerald-400">Block #14</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-2 py-0.5 text-[8px] tracking-[0.12em] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Autosaved
                </span>
              </div>
              <h1 className="mt-2.5 max-w-[850px] font-display text-[36px] font-bold uppercase leading-[0.92] tracking-[-0.015em] text-white sm:text-[42px] xl:text-[46px]">
                Block #14: Hypertrophy &amp; Base Strength{" "}
                <span className="block text-zinc-500 sm:inline">— 6 Weeks</span>
              </h1>
              <p className="mt-2.5 max-w-[660px] text-[12.5px] leading-relaxed text-zinc-400">
                Build the master plan once, progress loads week by week, then assign it to
                members. Synced copies follow your edits; customised copies stay protected.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openPdfImport}
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.09] bg-white/[0.04] px-4 text-[11.5px] font-bold text-zinc-100 transition hover:border-amber-400/30 hover:bg-white/[0.07] active:scale-[0.98]"
              >
                <FileText className="h-4 w-4 text-amber-300" strokeWidth={2.1} />
                Import from PDF
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-400 px-4 text-[11.5px] font-extrabold text-zinc-950 shadow-[0_14px_30px_-16px_rgba(52,211,153,0.95)] transition hover:bg-emerald-300 active:scale-[0.98]"
              >
                <Users className="h-4 w-4" strokeWidth={2.3} />
                Assign to Members
                <span className="rounded-md bg-zinc-950/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-zinc-950/80">
                  {ASSIGNED_MEMBERS.length}
                </span>
              </button>
            </div>
          </div>

          <div className="no-scrollbar mt-5 flex gap-1 overflow-x-auto border-b border-white/[0.07]">
            {sessions.map((session, index) => {
              const active = session.id === activeSession.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => selectSession(session.id)}
                  aria-pressed={active}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 rounded-t-xl px-3.5 py-2.5 text-[11.5px] font-bold transition",
                    active
                      ? "bg-white/[0.045] text-white"
                      : "text-zinc-500 hover:bg-white/[0.02] hover:text-zinc-200",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[9px] font-bold",
                      active ? "text-emerald-400" : "text-zinc-600",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {session.name}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[272px_minmax(0,1fr)] xl:grid-cols-[288px_minmax(0,1fr)] xl:gap-5">
            {/* Exercise library */}
            <aside className="flex max-h-[560px] flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0e0c]/85 shadow-[0_30px_80px_-45px_rgba(0,0,0,0.9)] backdrop-blur lg:sticky lg:top-[84px] lg:max-h-[calc(100dvh-104px)]">
              <div className="shrink-0 border-b border-white/[0.06] p-4 pb-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                      <Dumbbell className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                    <div>
                      <h2 className="font-display text-[23px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
                        Exercise Library
                      </h2>
                      <p className="mt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                        {EXERCISE_LIBRARY.length} movements · club library
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative mt-3.5">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={libraryQuery}
                    onChange={(event) => setLibraryQuery(event.target.value)}
                    placeholder="Search name, code or cue…"
                    aria-label="Search exercise library"
                    className="field-dark h-9 py-0 pl-9 pr-8 text-[11px] placeholder:text-zinc-600"
                  />
                  {libraryQuery !== "" && (
                    <button
                      type="button"
                      onClick={() => setLibraryQuery("")}
                      className="absolute right-2.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full bg-white/[0.06] text-zinc-400 transition hover:bg-white/[0.12] hover:text-white"
                      aria-label="Clear exercise search"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {LIBRARY_CATEGORIES.map((category) => {
                    const active = libraryCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setLibraryCategory(category)}
                        aria-pressed={active}
                        className={cn(
                          "h-7 rounded-lg px-2 text-[9px] font-bold transition active:scale-95",
                          active
                            ? "bg-emerald-400 text-zinc-950"
                            : "border border-white/[0.06] bg-white/[0.025] text-zinc-400 hover:border-white/[0.12] hover:text-zinc-200",
                        )}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="thin-scrollbar min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3.5">
                {filteredLibrary.map((exercise) => {
                  const inSession = activeSessionCodes.has(exercise.code);
                  const isNew = newRowId !== null && activeSession.rows.some(
                    (row) => row.id === newRowId && row.code === exercise.code,
                  );
                  return (
                    <div
                      key={exercise.id}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition",
                        isNew
                          ? "border-emerald-400/35 bg-emerald-400/[0.07]"
                          : "border-white/[0.06] bg-zinc-950/35 hover:border-white/[0.12] hover:bg-white/[0.03]",
                      )}
                    >
                      <span className="w-[42px] shrink-0 rounded-md bg-white/[0.05] px-1 py-1 text-center font-mono text-[8.5px] font-semibold text-zinc-300">
                        {exercise.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11.5px] font-semibold leading-tight text-zinc-100">
                          {exercise.name}
                        </p>
                        <p className="mt-1 flex items-center gap-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                          <span
                            className={cn("h-1.5 w-1.5 rounded-full", CATEGORY_DOT[exercise.category])}
                          />
                          {exercise.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={inSession}
                        onClick={() => addLibraryExercise(exercise)}
                        title={
                          inSession
                            ? `${exercise.name} is already in ${activeSession.name}`
                            : `Add ${exercise.name} to ${activeSession.name}`
                        }
                        aria-label={
                          inSession
                            ? `${exercise.name} is already in ${activeSession.name}`
                            : `Add ${exercise.name} to ${activeSession.name}`
                        }
                        className={cn(
                          "grid h-7 w-7 shrink-0 place-items-center rounded-lg border transition",
                          inSession
                            ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                            : "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:border-emerald-400/40 hover:bg-emerald-400 hover:text-zinc-950 active:scale-95",
                        )}
                      >
                        {inSession ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                        ) : (
                          <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
                        )}
                      </button>
                    </div>
                  );
                })}

                {filteredLibrary.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-white/[0.1] px-4 py-8 text-center">
                    <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-white/[0.04] text-zinc-500">
                      <Search className="h-4 w-4" />
                    </span>
                    <p className="mt-3 text-[11.5px] font-bold text-zinc-200">
                      No exercises match
                    </p>
                    <p className="mt-1 text-[10px] leading-relaxed text-zinc-500">
                      Try “squat”, “mobility” or clear the category filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setLibraryQuery("");
                        setLibraryCategory("All");
                      }}
                      className="mt-3 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold text-zinc-200 transition hover:bg-white/[0.08]"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-2.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-600">
                <span>
                  Showing {filteredLibrary.length} of {EXERCISE_LIBRARY.length}
                </span>
                <span className="truncate text-zinc-500">{activeSession.name}</span>
              </div>
            </aside>

            {/* Six-week programme canvas */}
            <div className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0e0c]/85 shadow-[0_30px_80px_-45px_rgba(0,0,0,0.9)] backdrop-blur">
              <div className="flex flex-col gap-2 border-b border-white/[0.07] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-400">
                    Session plan
                  </p>
                  <h2 className="mt-1 font-display text-[28px] font-semibold uppercase leading-none tracking-[-0.005em] text-white">
                    {activeSession.name}
                  </h2>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
                    {activeSession.focus} · {warmupRows.length + mainRows.length} movements ·{" "}
                    {week3WorkingSets} working sets in Week 3
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Master copy · edits autosave
                  </span>
                </div>
              </div>

              {linkSourceRow && (
                <div className="animate-fade-in flex flex-col gap-2 border-b border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-400/12 text-emerald-300">
                      <Link2 className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </span>
                    <p className="text-[11px] leading-relaxed text-zinc-300">
                      <span className="font-bold text-emerald-100">
                        Linking {linkSourceRow.code} · {linkSourceRow.name}.
                      </span>{" "}
                      Choose a second main-block exercise to pair as a superset.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLinkSourceId(null)}
                    className="h-8 shrink-0 self-start rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-[10px] font-bold text-zinc-200 transition hover:bg-white/[0.08] sm:self-auto"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {activeRow ? (
                <div className="animate-fade-in flex flex-col gap-2.5 border-b border-amber-400/15 bg-amber-400/[0.06] px-4 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
                  <div className="flex items-start gap-2.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-400/12 text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold leading-snug text-amber-100">
                        Week 1 template · {activeRow.code} {activeRow.name}
                      </p>
                      <p className="mt-0.5 text-[10px] leading-relaxed text-zinc-400">
                        {activeBaseLoad !== null
                          ? "Copy Week 1 sets, reps and rest across the block, adding 2.5 kg to the load each week."
                          : "Bodyweight or banded load: progress reps or time manually across the weeks."}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 pl-9 lg:pl-0">
                    {activeBaseLoad === null && (
                      <span className="rounded-lg border border-white/[0.07] bg-zinc-950/50 px-2.5 py-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                        Numeric load needed
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={activeBaseLoad === null}
                      onClick={() => propagateProgression(activeRow.id)}
                      className={cn(
                        "inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[10px] font-extrabold uppercase tracking-[0.05em] transition",
                        activeBaseLoad !== null
                          ? "bg-amber-400 text-zinc-950 shadow-[0_10px_22px_-12px_rgba(251,191,36,0.9)] hover:bg-amber-300 active:scale-[0.98]"
                          : "bg-zinc-800 text-zinc-500",
                      )}
                    >
                      Propagate +2.5 kg/wk
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveRowId(null)}
                      aria-label="Dismiss progression helper"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.07] text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                !linkSourceRow && (
                  <div className="flex items-start gap-2.5 border-b border-white/[0.06] bg-zinc-950/35 px-4 py-2.5">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    <p className="text-[10px] leading-relaxed text-zinc-500">
                      <span className="font-semibold text-zinc-300">Tip:</span> Click into any
                      Week 1 field to unlock one-click progression across Weeks 2–6. Loads are kg
                      or BW; rest is in seconds. Use the link icon on a main row to pair a
                      superset.
                    </p>
                  </div>
                )
              )}

              <div className="thin-scrollbar overflow-x-auto">
                <div className="min-w-[1050px]">
                  <div
                    className={cn(
                      "grid border-b border-white/[0.07] bg-zinc-900/65",
                      GRID_COLS,
                    )}
                  >
                    <div className="border-r border-white/[0.055] px-4 py-3">
                      <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                        Exercise
                      </p>
                      <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.1em] text-zinc-600">
                        Sets · reps · load · rest
                      </p>
                    </div>
                    {WEEK_NAMES.map((weekName, index) => {
                      const isCurrentWeek = index === 2;
                      return (
                        <div
                          key={weekName}
                          className={cn(
                            "relative border-r border-white/[0.055] px-2.5 py-2.5 last:border-r-0",
                            isCurrentWeek && "bg-emerald-400/[0.07]",
                          )}
                        >
                          {isCurrentWeek && (
                            <span className="absolute inset-x-0 top-0 h-[2px] bg-emerald-400" />
                          )}
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={cn(
                                "font-mono text-[10px] font-bold uppercase tracking-[0.08em]",
                                isCurrentWeek ? "text-emerald-300" : "text-zinc-200",
                              )}
                            >
                              {weekName}
                            </span>
                            {isCurrentWeek ? (
                              <span className="rounded-full bg-emerald-400/15 px-1.5 py-0.5 font-mono text-[6.5px] font-bold uppercase tracking-[0.08em] text-emerald-300">
                                Now
                              </span>
                            ) : index === 0 ? (
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-amber-400"
                                title="Edit Week 1 to unlock the progression helper"
                              />
                            ) : null}
                          </div>
                          <p className="mt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                            {WEEK_PHASES[index]}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-zinc-950/60 px-4 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Flame className="h-3.5 w-3.5 shrink-0 text-emerald-400" strokeWidth={2.2} />
                      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-300">
                        Warm-up &amp; Mobility
                      </span>
                      <span className="truncate text-[9.5px] text-zinc-500">
                        {warmupRows.length} movements · prepare joints, raise temperature
                      </span>
                    </div>
                    <span className="hidden shrink-0 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-600 sm:inline">
                      Straight sets
                    </span>
                  </div>

                  {warmupRows.map((row) => renderRow(row, undefined))}

                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-zinc-950/60 px-4 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-400" strokeWidth={2.2} />
                      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-300">
                        Superset &amp; Main Blocks
                      </span>
                      <span className="truncate text-[9.5px] text-zinc-500">
                        {mainRows.length} movements · {supersetCount} supersets ·{" "}
                        {unpairedMainCount} main lifts
                      </span>
                    </div>
                    <span className="hidden shrink-0 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-600 sm:inline">
                      Paired rows share a bracket
                    </span>
                  </div>

                  {mainRows.map((row) => renderRow(row, supersetTags.get(row.id)))}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] bg-zinc-950/40 px-4 py-2.5">
                    <p className="font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-600">
                      Progression arc · Base → Build → Peak · +2.5 kg/wk helper available from Week 1
                    </p>
                    {activeRow && (
                      <span className="font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-amber-300/80">
                        Editing source · {activeRow.code}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {pdfOpen && (
        <PdfImportModal
          open={pdfOpen}
          mappedCode={pdfMappedCode}
          onMap={(code) => setPdfMappedCode(code)}
          onClose={() => setPdfOpen(false)}
          onSave={handleSavePdf}
        />
      )}

      {drawerOpen && <AssignDrawer onClose={() => setDrawerOpen(false)} />}

      {toast && (
        <div className="pointer-events-none fixed inset-x-4 bottom-5 z-[80] flex justify-center md:inset-x-auto md:bottom-6 md:right-6 md:justify-end">
          <div
            key={toast.id}
            className={cn(
              "animate-toast-in flex w-full max-w-[410px] items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl",
              TOAST_STYLES[toast.tone].panel,
            )}
            role="status"
            aria-live="polite"
          >
            <span
              className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                TOAST_STYLES[toast.tone].iconWrap,
              )}
            >
              {toastIcon}
            </span>
            <div className="min-w-0">
              <p className="text-[11.5px] font-bold leading-tight text-white">{toast.title}</p>
              {toast.detail && (
                <p className="mt-1 text-[10.5px] leading-relaxed text-zinc-400">{toast.detail}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
