"use client";

import { useState } from "react";
import { Check, RefreshCw, Search, Shield, SquarePen, Users, X } from "lucide-react";
import { ASSIGNED_MEMBERS } from "@/lib/gym-data";
import { cn } from "@/lib/utils";

interface AssignDrawerProps {
  onClose: () => void;
}

type SyncFilter = "all" | "synced" | "customised";

const FILTERS: Array<{ id: SyncFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "synced", label: "Synced" },
  { id: "customised", label: "Customised" },
];

export function AssignDrawer({ onClose }: AssignDrawerProps) {
  const [filter, setFilter] = useState<SyncFilter>("all");
  const [query, setQuery] = useState("");

  const syncedCount = ASSIGNED_MEMBERS.filter((member) => member.sync === "synced").length;
  const customisedCount = ASSIGNED_MEMBERS.length - syncedCount;

  const filtered = ASSIGNED_MEMBERS.filter((member) => {
    const matchesFilter = filter === "all" || member.sync === filter;
    const normalized = query.trim().toLowerCase();
    const matchesQuery =
      normalized === "" ||
      member.name.toLowerCase().includes(normalized) ||
      member.tier.toLowerCase().includes(normalized) ||
      member.note.toLowerCase().includes(normalized);
    return matchesFilter && matchesQuery;
  });

  const countFor = (id: SyncFilter) => {
    if (id === "synced") return syncedCount;
    if (id === "customised") return customisedCount;
    return ASSIGNED_MEMBERS.length;
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-drawer-title"
      onClick={onClose}
    >
      <aside
        className="animate-drawer-in flex h-full w-full max-w-[470px] flex-col border-l border-white/[0.08] bg-[#0a0d0b] shadow-[-40px_0_100px_-40px_rgba(0,0,0,0.95)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 py-5">
          <div>
            <p className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-emerald-400">
              Assignment
            </p>
            <h2
              id="assign-drawer-title"
              className="mt-1 font-display text-[34px] font-bold uppercase leading-none tracking-[-0.01em] text-white"
            >
              Assign to Members
            </h2>
            <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-400">
              Block #14 · Hypertrophy &amp; Base Strength — 6 Weeks
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white active:scale-95"
            aria-label="Close assigned members"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4">
          <div className="rounded-2xl border border-white/[0.07] bg-zinc-900/45 p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-400/10 text-emerald-300">
                <Users className="h-4 w-4" strokeWidth={2.1} />
              </span>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                <span className="font-bold text-zinc-100">Master edits</span> publish to every
                synced copy.{" "}
                <span className="font-bold text-zinc-100">Customised copies</span> stay protected
                and are never overwritten.
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.07]">
            <div className="bg-[#0a0d0b] px-3.5 py-3">
              <p className="font-display text-[27px] font-bold leading-none text-white">
                {ASSIGNED_MEMBERS.length}
              </p>
              <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                Assigned
              </p>
            </div>
            <div className="bg-[#0a0d0b] px-3.5 py-3">
              <p className="font-display text-[27px] font-bold leading-none text-emerald-300">
                {syncedCount}
              </p>
              <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                Synced
              </p>
            </div>
            <div className="bg-[#0a0d0b] px-3.5 py-3">
              <p className="font-display text-[27px] font-bold leading-none text-amber-300">
                {customisedCount}
              </p>
              <p className="mt-1.5 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-zinc-500">
                Customised
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-1 rounded-xl border border-white/[0.07] bg-zinc-950/60 p-1">
              {FILTERS.map((item) => {
                const active = filter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFilter(item.id)}
                    aria-pressed={active}
                    className={cn(
                      "flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-[10.5px] font-bold transition active:scale-[0.98]",
                      active
                        ? "bg-white text-zinc-950 shadow-[0_6px_16px_-10px_rgba(0,0,0,0.9)]"
                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200",
                    )}
                  >
                    {item.label}
                    <span
                      className={cn(
                        "font-mono text-[8.5px] font-bold",
                        active ? "text-zinc-500" : "text-zinc-600",
                      )}
                    >
                      {countFor(item.id)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search members or notes…"
                aria-label="Search assigned members"
                className="field-dark h-10 py-0 pl-9 pr-8 text-[11.5px] placeholder:text-zinc-600"
              />
              {query !== "" && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-full bg-white/[0.06] text-zinc-400 transition hover:bg-white/[0.12] hover:text-white"
                  aria-label="Clear member search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-3.5 space-y-2">
            {filtered.map((member) => {
              const synced = member.sync === "synced";
              return (
                <div
                  key={member.id}
                  className={cn(
                    "rounded-2xl border p-3.5 transition-colors",
                    synced
                      ? "border-white/[0.07] bg-zinc-900/45 hover:border-white/[0.1]"
                      : "border-amber-400/[0.14] bg-amber-400/[0.025] hover:border-amber-400/25",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-linear-to-br font-display text-[16px] font-bold text-zinc-950",
                        member.tone,
                      )}
                    >
                      {member.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                        <p className="text-[12.5px] font-bold text-white">{member.name}</p>
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-mono text-[8px] font-bold uppercase leading-none tracking-[0.04em]",
                            synced
                              ? "bg-emerald-400/12 text-emerald-300"
                              : "bg-amber-400/12 text-amber-300",
                          )}
                        >
                          {synced ? (
                            <RefreshCw className="h-2.5 w-2.5" strokeWidth={2.4} />
                          ) : (
                            <SquarePen className="h-2.5 w-2.5" strokeWidth={2.4} />
                          )}
                          {synced ? "Synced with Master" : "Customised Copy"}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[9px] text-zinc-500">{member.tier}</p>
                      <p
                        className={cn(
                          "mt-2 flex items-start gap-1.5 text-[10.5px] leading-relaxed",
                          synced ? "text-zinc-400" : "text-amber-100/70",
                        )}
                      >
                        {synced ? (
                          <RefreshCw className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400/80" />
                        ) : (
                          <Shield className="mt-0.5 h-3 w-3 shrink-0 text-amber-300/80" />
                        )}
                        <span>
                          <span className="font-semibold text-zinc-300">
                            {synced
                              ? "Gets master edits automatically. "
                              : "Protected from master overwrites. "}
                          </span>
                          {member.note}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/[0.1] px-5 py-10 text-center">
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white/[0.04] text-zinc-500">
                  <Search className="h-4 w-4" />
                </span>
                <p className="mt-3 text-[12px] font-bold text-zinc-200">No members match</p>
                <p className="mx-auto mt-1 max-w-[240px] text-[10.5px] leading-relaxed text-zinc-500">
                  Try a different name, tier or clear the filters to see everyone on this block.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                  className="mt-3 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold text-zinc-200 transition hover:bg-white/[0.08]"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/[0.07] bg-zinc-950/45 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Showing {filtered.length} of {ASSIGNED_MEMBERS.length}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 text-[11px] font-extrabold uppercase tracking-[0.08em] text-zinc-950 shadow-[0_10px_24px_-12px_rgba(52,211,153,0.9)] transition hover:bg-emerald-300 active:scale-[0.98]"
            >
              <Check className="h-4 w-4" strokeWidth={2.6} />
              Done
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
