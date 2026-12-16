"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleCheck,
  FileText,
  TriangleAlert,
  X,
} from "lucide-react";
import { EXERCISE_LIBRARY, PDF_DRAFT, PDF_UNMATCHED_TARGET } from "@/lib/gym-data";
import { cn } from "@/lib/utils";

interface PdfImportModalProps {
  open: boolean;
  mappedCode: string | null;
  onMap: (code: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export function PdfImportModal({
  open,
  mappedCode,
  onMap,
  onClose,
  onSave,
}: PdfImportModalProps) {
  if (!open) return null;

  const autoMatched = PDF_DRAFT.filter((item) => item.matchedCode).length;
  const needsReview = PDF_DRAFT.length - autoMatched;
  const mappedExercise = EXERCISE_LIBRARY.find((exercise) => exercise.code === mappedCode);
  const mappedCount = autoMatched + (mappedExercise ? 1 : 0);
  const allMatched = mappedCount === PDF_DRAFT.length;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-in relative flex max-h-[93dvh] w-full max-w-[760px] flex-col overflow-hidden rounded-t-[24px] border border-white/[0.09] bg-[#0b0e0c] shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95)] sm:rounded-[24px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-400/12 text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
              <FileText className="h-5 w-5" strokeWidth={2} />
            </span>
            <div>
              <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
                PDF import · Safety review
              </p>
              <h2
                id="pdf-modal-title"
                className="mt-1 font-display text-[30px] font-bold uppercase leading-none tracking-[-0.01em] text-white sm:text-[34px]"
              >
                Import from PDF
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white active:scale-95"
            aria-label="Close PDF import"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-zinc-950/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.04] font-mono text-[8px] font-bold text-zinc-300">
                PDF
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-bold text-zinc-100">
                  Block14_Hypertrophy_Base_Strength.pdf
                </p>
                <p className="mt-0.5 font-mono text-[9px] text-zinc-500">
                  2 pages · 148 KB · parsed just now
                </p>
              </div>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-zinc-400">
              Target · Session 1 Lower Body
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07]">
            <div className="bg-[#0b0e0c] px-3.5 py-3">
              <p className="font-display text-[27px] font-bold leading-none text-white">
                {PDF_DRAFT.length}
              </p>
              <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Exercises parsed
              </p>
            </div>
            <div className="bg-[#0b0e0c] px-3.5 py-3">
              <p className="font-display text-[27px] font-bold leading-none text-emerald-300">
                {mappedCount}
              </p>
              <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Matched to library
              </p>
            </div>
            <div className="bg-[#0b0e0c] px-3.5 py-3">
              <p
                className={cn(
                  "font-display text-[27px] font-bold leading-none",
                  allMatched ? "text-emerald-300" : "text-amber-300",
                )}
              >
                {PDF_DRAFT.length - mappedCount}
              </p>
              <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                Need review
              </p>
            </div>
          </div>

          <div
            className={cn(
              "mt-4 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3",
              allMatched
                ? "border-emerald-400/20 bg-emerald-400/[0.06]"
                : "border-amber-400/25 bg-amber-400/[0.07]",
            )}
          >
            {allMatched ? (
              <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            ) : (
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            )}
            <div>
              <p
                className={cn(
                  "text-[11.5px] font-bold",
                  allMatched ? "text-emerald-100" : "text-amber-100",
                )}
              >
                {allMatched
                  ? "Every exercise is matched. Ready to save."
                  : `${needsReview} exercise needs your review before saving.`}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-zinc-400">
                {allMatched
                  ? "The draft will be saved to Session 1 · Lower Body. Existing exercises are skipped."
                  : "We never guess an unmatched movement. Confirm which library exercise it is, then save."}
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.07]">
            <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-white/[0.06] bg-zinc-950/60 px-4 py-2.5 font-mono text-[8px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              <span>Parsed draft</span>
              <span>Match status</span>
            </div>

            <div className="divide-y divide-white/[0.05]">
              {PDF_DRAFT.map((item) => {
                const isUnmatched = item.confidence === null;
                const isMapped = isUnmatched && Boolean(mappedExercise);

                if (isUnmatched) {
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "border-l-2 px-4 py-3.5 transition-colors",
                        isMapped
                          ? "border-emerald-400 bg-emerald-400/[0.045]"
                          : "border-amber-400 bg-amber-400/[0.07]",
                      )}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={cn(
                              "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg",
                              isMapped
                                ? "bg-emerald-400/15 text-emerald-300"
                                : "bg-amber-400/15 text-amber-300",
                            )}
                          >
                            {isMapped ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                            ) : (
                              <TriangleAlert className="h-3.5 w-3.5" strokeWidth={2.2} />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-amber-300/80">
                              {item.parsedCode} · No exact library match
                            </p>
                            <p className="mt-1 text-[12.5px] font-bold leading-snug text-white">
                              {item.parsedName}
                            </p>
                            <p className="mt-1 font-mono text-[9px] text-zinc-400">
                              {item.prescription}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.08em]",
                            isMapped
                              ? "bg-emerald-400/15 text-emerald-300"
                              : "bg-amber-400/15 text-amber-300",
                          )}
                        >
                          {isMapped ? "Mapped · ready" : "Unmatched · review first"}
                        </span>
                      </div>

                      <div className="mt-3 sm:pl-10">
                        {isMapped && mappedExercise ? (
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-emerald-200">
                              <CircleCheck className="h-3.5 w-3.5" />
                              Mapped to {mappedExercise.code} · {mappedExercise.name}
                            </span>
                            <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-emerald-300/90">
                              Manual match
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <label
                              htmlFor="pdf-map-select"
                              className="shrink-0 font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-amber-200/80"
                            >
                              Map to library exercise
                            </label>
                            <div className="relative min-w-0 flex-1">
                              <select
                                id="pdf-map-select"
                                value=""
                                onChange={(event) => {
                                  if (event.target.value) onMap(event.target.value);
                                }}
                                className="field-dark h-9 w-full appearance-none py-0 pl-3 pr-8 text-[11.5px] font-semibold"
                              >
                                <option value="" disabled>
                                  Choose the matching exercise…
                                </option>
                                <option value={PDF_UNMATCHED_TARGET}>
                                  LUN-04 · Dumbbell Bulgarian Split Squat (96% suggestion)
                                </option>
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={item.id} className="flex items-start justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300">
                        <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12px] font-bold leading-snug text-zinc-100">
                          <span className="mr-1.5 font-mono text-[9px] font-semibold text-zinc-500">
                            {item.matchedCode}
                          </span>
                          {item.parsedName}
                        </p>
                        <p className="mt-1 font-mono text-[9px] text-zinc-500">
                          {item.prescription}
                          {item.matchedName && item.matchedName !== item.parsedName && (
                            <span className="text-zinc-600">
                              {" "}
                              → library name: {item.matchedName}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-[0.08em] text-emerald-300">
                        Matched
                      </span>
                      <p className="mt-1 font-mono text-[8px] text-zinc-500">{item.confidence}%</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] bg-zinc-950/45 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-[10px] leading-relaxed text-zinc-500">
            Nothing is saved to the programme until every row is matched.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 flex-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-[11px] font-bold text-zinc-300 transition hover:bg-white/[0.07] active:scale-[0.98] sm:flex-none"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={!allMatched}
              className={cn(
                "inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-[11px] font-extrabold uppercase tracking-[0.06em] transition sm:flex-none",
                allMatched
                  ? "bg-emerald-400 text-zinc-950 shadow-[0_10px_24px_-12px_rgba(52,211,153,0.9)] hover:bg-emerald-300 active:scale-[0.98]"
                  : "bg-zinc-800 text-zinc-500 ring-1 ring-inset ring-white/[0.05]",
              )}
            >
              Save import
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
