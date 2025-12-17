import React from "react";

export function Card(props: {
  title: string;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="app-card">
      <div className="app-card-header">
        <div>
          <div className="app-card-title">{props.title}</div>
          {props.subtitle ? <div className="app-card-subtitle">{props.subtitle}</div> : null}
        </div>
        {props.right ? <div className="shrink-0">{props.right}</div> : null}
      </div>

      <div className="app-card-body">{props.children}</div>
    </section>
  );
}
