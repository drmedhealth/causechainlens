"use client";

import { ArrowRight, ExternalLink, Link2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { EXAMPLES, type ExampleCase } from "@/data/examples";
import { getRule } from "@/data/rules";
import { SeverityBadge } from "@/features/worksheet/severity";
import { evaluate } from "@/lib/engine/engine";
import { LINE_KEYS, MANNER_LABEL, type Worksheet } from "@/lib/worksheet/types";
import { useWorksheetStore } from "@/stores/worksheetStore";

function Chain({ ws, tone }: { ws: Worksheet; tone: "before" | "after" }) {
  const result = evaluate(ws);
  const lines = LINE_KEYS.filter((k) => ws.partI[k].text.trim());
  return (
    <div className="space-y-2">
      <ol className="space-y-1.5 text-sm">
        {lines.map((k) => (
          <li
            key={k}
            className={
              result.underlying?.line === k
                ? "flex gap-2 rounded-sm bg-sun-soft px-2 py-1"
                : "flex gap-2 px-2 py-1"
            }
          >
            <span className="smallcaps pt-0.5 text-muted">{k}.</span>
            <span className="min-w-0 flex-1">{ws.partI[k].text}</span>
            <span className="shrink-0 font-mono text-xs text-muted">{ws.partI[k].interval}</span>
          </li>
        ))}
      </ol>
      {ws.partII && (
        <p className="px-2 text-sm">
          <span className="font-semibold">Part II:</span> {ws.partII}
        </p>
      )}
      <p className="px-2 text-xs text-muted">
        Manner: {ws.manner ? MANNER_LABEL[ws.manner] : "blank"} · ME/coroner contacted:{" "}
        {ws.meContacted || "blank"}
      </p>
      <p className="px-2 text-xs font-semibold">
        {tone === "before"
          ? `${result.counts.error} errors, ${result.counts.warning} warnings, ${result.counts.suggestion} suggestions`
          : result.counts.error + result.counts.warning === 0
            ? `No errors or warnings · ${result.counts.suggestion} suggestions`
            : `${result.counts.error} errors, ${result.counts.warning} warnings`}
      </p>
    </div>
  );
}

function ExampleCard({ example }: { example: ExampleCase }) {
  const load = useWorksheetStore((s) => s.load);
  const router = useRouter();
  return (
    <article className="card p-5 sm:p-6" data-testid="example-card" id={example.id}>
      <h2 className="text-2xl">{example.title}</h2>
      <p className="mt-1 text-sm text-muted">{example.scenario}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="border-t-2 border-danger pt-3">
          <p className="smallcaps mb-2 px-2 text-danger">Before</p>
          <Chain ws={example.before} tone="before" />
        </div>
        <div className="border-t-2 border-ok pt-3">
          <p className="smallcaps mb-2 px-2 text-ok">After (one acceptable rewrite)</p>
          <Chain ws={example.after} tone="after" />
        </div>
      </div>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
        {example.changes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="mt-4 space-y-2">
        {example.illustrates.map((id) => {
          const rule = getRule(id);
          return (
            <p key={id} className="flex flex-wrap items-center gap-2 text-xs">
              <SeverityBadge severity={rule.severity} />
              <span className="font-semibold">{rule.title}</span>
              <a
                href={rule.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1"
              >
                {rule.source.split(",")[0]}, {rule.section}
                <ExternalLink aria-hidden className="size-3" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </p>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-outline btn-sm"
          onClick={() => {
            load(example.before, example.id);
            router.push("/worksheet");
          }}
        >
          Open “before” in the worksheet <ArrowRight aria-hidden className="size-4" />
        </button>
        <button
          type="button"
          className="btn-outline btn-sm"
          onClick={() => {
            load(example.after, example.id);
            router.push("/worksheet");
          }}
        >
          Open “after” <ArrowRight aria-hidden className="size-4" />
        </button>
      </div>
    </article>
  );
}

export function ExamplesGallery() {
  return (
    <div className="container-page space-y-6 py-10">
      <p className="flex items-center gap-2 text-sm text-muted">
        <Link2 aria-hidden className="size-4 text-primary" />
        The highlighted line is the underlying cause as entered. Every case is synthetic.
      </p>
      {EXAMPLES.map((e) => (
        <ExampleCard key={e.id} example={e} />
      ))}
    </div>
  );
}
