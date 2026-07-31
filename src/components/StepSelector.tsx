"use client";

import { ETAPAS } from "@/lib/types";

export default function StepSelector({
  etapaIdx,
  onChange,
}: {
  etapaIdx: number;
  onChange: (idx: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {ETAPAS.map((label, idx) => {
        const state =
          idx < etapaIdx ? "done" : idx === etapaIdx ? "current" : "pending";
        return (
          <button
            key={label}
            type="button"
            onClick={() => onChange(idx)}
            title={label}
            className={`flex items-center gap-2 rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              state === "current"
                ? "border-accent bg-accent text-white"
                : state === "done"
                  ? "border-border bg-[#e9ecf2] text-foreground"
                  : "border-border bg-white text-foreground-muted hover:border-accent/50"
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                state === "current"
                  ? "bg-white text-accent"
                  : state === "done"
                    ? "bg-accent text-white"
                    : "bg-[#dde1e8] text-foreground-muted"
              }`}
            >
              {idx + 1}
            </span>
            {label}
          </button>
        );
      })}
    </div>
  );
}
