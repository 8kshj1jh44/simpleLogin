"use client";

import { useEffect, useState } from "react";
import { Dumbbell, LayoutGrid, Smartphone } from "lucide-react";
import { MemberApp } from "@/components/member/MemberApp";
import { OwnerApp } from "@/components/owner/OwnerApp";
import type { ViewMode } from "@/lib/types";
import { cn } from "@/lib/utils";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-emerald-400 text-zinc-950 shadow-[0_8px_24px_-8px_rgba(52,211,153,0.55)]">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-white/15" />
        <Dumbbell className="relative h-[18px] w-[18px]" strokeWidth={2.4} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[25px] font-black uppercase leading-none tracking-[0.04em] text-white">
          Forge
        </span>
        <span className="mt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.26em] text-zinc-500">
          Athletic Club
        </span>
      </span>
    </div>
  );
}

function ViewSwitcher({
  view,
  onChange,
  className,
}: {
  view: ViewMode;
  onChange: (next: ViewMode) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label="Prototype view"
      className={cn(
        "relative inline-grid grid-cols-2 rounded-full border border-white/[0.08] bg-zinc-900/85 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_14px_36px_-18px_rgba(0,0,0,0.9)] backdrop-blur",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-emerald-400 shadow-[0_6px_18px_-6px_rgba(52,211,153,0.75)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          view === "owner" && "translate-x-[calc(100%+0.25rem)]",
        )}
      />
      <button
        type="button"
        role="tab"
        aria-selected={view === "member"}
        onClick={() => onChange("member")}
        className={cn(
          "relative z-10 flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-[12px] font-bold transition-colors duration-200 sm:px-5",
          view === "member" ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100",
        )}
      >
        <Smartphone className="h-3.5 w-3.5" strokeWidth={2.2} />
        Member
        <span className="hidden font-semibold opacity-75 sm:inline">· Today&apos;s Session</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "owner"}
        onClick={() => onChange("owner")}
        className={cn(
          "relative z-10 flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-[12px] font-bold transition-colors duration-200 sm:px-5",
          view === "owner" ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100",
        )}
      >
        <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2.2} />
        Owner
        <span className="hidden font-semibold opacity-75 sm:inline">· 6-Week Builder</span>
      </button>
    </div>
  );
}

function PrototypeTag() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        Live prototype
      </span>
      <span className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-600 xl:inline">
        Mock data · no login
      </span>
    </div>
  );
}

export function AppShell() {
  const [view, setView] = useState<ViewMode>("member");

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "member" || hash === "owner") setView(hash);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const changeView = (next: ViewMode) => {
    setView(next);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${next}`);
    }
  };

  return (
    <div className="page-atmosphere flex min-h-dvh flex-col">
      <header className="sticky top-0 z-50 h-[112px] shrink-0 border-b border-white/[0.06] bg-[#060807]/85 backdrop-blur-xl md:h-[68px]">
        <div className="mx-auto flex h-full max-w-[1600px] flex-col justify-between px-4 py-3 md:hidden">
          <div className="flex h-9 items-center justify-between">
            <Brand />
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Demo
            </span>
          </div>
          <ViewSwitcher view={view} onChange={changeView} className="w-full" />
        </div>

        <div className="mx-auto hidden h-full max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 md:grid">
          <Brand />
          <ViewSwitcher view={view} onChange={changeView} className="justify-self-center" />
          <div className="justify-self-end">
            <PrototypeTag />
          </div>
        </div>
      </header>

      <main className="relative flex-1">
        <div className={view === "member" ? "block" : "hidden"}>
          <MemberApp />
        </div>
        <div className={view === "owner" ? "block" : "hidden"}>
          <OwnerApp />
        </div>
      </main>
    </div>
  );
}
