import React from "react";

function parseNumber(raw: string): number | undefined {
  const cleaned = raw.replace(/[^\d.,-]/g, "").replace(",", ".");
  if (!cleaned.trim()) return undefined;
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return undefined;
  return n;
}

export function NumberInput(props: {
  value: string;
  onChange: (raw: string, num: number | undefined) => void;
  placeholder?: string;
  suffix?: string;
}) {
  return (
    <div className="relative">
      <input
        className="app-input pr-14"
        inputMode="decimal"
        value={props.value}
        placeholder={props.placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          props.onChange(raw, parseNumber(raw));
        }}
      />
      {props.suffix ? (
        <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm text-slate-500">
          {props.suffix}
        </div>
      ) : null}
    </div>
  );
}
