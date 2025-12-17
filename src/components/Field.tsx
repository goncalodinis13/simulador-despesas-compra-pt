import React from "react";

export function Field(props: {
  label: string;
  hint?: React.ReactNode;
  rightHint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <div className="text-sm font-semibold text-slate-900">{props.label}</div>
        {props.rightHint ? <div className="text-sm text-slate-500">{props.rightHint}</div> : null}
      </div>

      {props.hint ? <div className="text-sm text-slate-500">{props.hint}</div> : null}

      {props.children}
    </div>
  );
}
