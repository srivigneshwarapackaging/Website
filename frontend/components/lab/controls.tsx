"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { fromUnit, toUnit, type Unit } from "@/lib/box-lab";

/** Form pieces shared by the Lab's steps. */

export function Group({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="text-[0.9rem] font-semibold text-text-primary">
        {label}
        {hint && <span className="ml-2 font-normal text-text-muted">{hint}</span>}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function Choice({
  active,
  onClick,
  title,
  hint,
  tag,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
  tag?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-h-[60px] w-full flex-col items-start justify-center rounded-[10px] border px-4 py-3 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper",
        active ? "border-copper bg-copper/[0.06]" : "border-charcoal/12 bg-white hover:border-copper/50"
      )}
    >
      <span className="flex w-full flex-wrap items-baseline justify-between gap-x-3">
        <span className={cn("text-[0.9rem] font-semibold", active ? "text-copper-dark" : "text-text-primary")}>
          {title}
        </span>
        {tag && <span className="text-[0.75rem] font-semibold text-copper">{tag}</span>}
      </span>
      {hint && <span className="mt-0.5 text-[0.8rem] leading-snug text-text-muted">{hint}</span>}
    </button>
  );
}

/** A measurement. Keeps what was typed while focused, so units never fight the cursor. */
export function Measure({
  label,
  value,
  onChange,
  unit,
}: {
  label: string;
  /** Millimetres, or kilograms when `unit` is "kg". */
  value: number;
  onChange: (value: number) => void;
  unit: Unit | "kg";
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = unit === "kg" ? value : toUnit(value, unit);
  return (
    <div className="min-w-0 rounded-[10px] border border-charcoal/15 bg-white px-3.5 py-2.5 transition-colors duration-200 focus-within:border-copper focus-within:ring-2 focus-within:ring-copper/15">
      <label htmlFor={id} className="block text-[0.8rem] text-text-secondary">
        {label}
      </label>
      <div className="mt-0.5 flex items-baseline gap-1.5">
        <input
          id={id}
          type="number"
          min={0}
          step="any"
          inputMode="decimal"
          value={draft ?? (shown || "")}
          onChange={(event) => {
            setDraft(event.target.value);
            const next = Math.max(0, Number(event.target.value) || 0);
            onChange(unit === "kg" ? next : fromUnit(next, unit));
          }}
          onBlur={() => setDraft(null)}
          className="w-full min-w-0 bg-transparent font-hero text-xl font-bold tabular-nums text-text-primary !outline-none max-lg:[@media(min-height:600px)]:scroll-mt-[calc(clamp(240px,38svh,360px)+100px)] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <span className="text-[0.8rem] text-text-muted">{unit}</span>
      </div>
    </div>
  );
}

export function UnitSwitch({ unit, onChange }: { unit: Unit; onChange: (unit: Unit) => void }) {
  return (
    <div role="group" aria-label="Units" className="inline-flex gap-1 rounded-[10px] border border-charcoal/12 p-1">
      {(["mm", "cm", "in"] as const).map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={unit === id}
          className={cn(
            "min-h-[36px] min-w-[44px] rounded-[7px] px-2.5 text-[0.8rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper",
            unit === id ? "bg-charcoal text-white" : "text-text-secondary hover:text-text-primary"
          )}
        >
          {id}
        </button>
      ))}
    </div>
  );
}
