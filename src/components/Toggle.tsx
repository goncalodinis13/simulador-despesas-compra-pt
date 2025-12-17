import React from "react";

export function Toggle(props: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="app-card px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-900">{props.label}</div>
          {props.hint ? <div className="mt-1 text-sm text-slate-500">{props.hint}</div> : null}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={props.checked}
          onClick={() => props.onChange(!props.checked)}
          className={[
            "relative h-7 w-12 rounded-full border transition",
            props.checked ? "border-emerald-500 bg-emerald-500" : "border-slate-300 bg-slate-200"
          ].join(" ")}
        >
          <span
            className={[
              "absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-white shadow transition",
              props.checked ? "left-6" : "left-1"
            ].join(" ")}
          />
        </button>
      </div>
    </div>
  );
}
