"use client";

import { BadgeCheck, ExternalLink } from "lucide-react";

import { ACCEPTED_PRACTICES, getRule, SEVERITIES } from "@/data/rules";
import { RULES_VERIFIED_ON, SOURCES } from "@/data/sources";
import { TARGET_LABELS, type Evaluation, type Finding } from "@/lib/engine/engine";
import { cn } from "@/lib/utils/cn";

import { SEVERITY_META, SeverityBadge } from "./severity";

export function VerifiedStamp({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs leading-relaxed text-muted", className)} data-testid="verified-stamp">
      Rules data verified on <strong className="text-ink">{RULES_VERIFIED_ON}</strong>. Confirm
      against the official{" "}
      <a href={SOURCES.hb2023.url} target="_blank" rel="noreferrer" className="font-semibold">
        NCHS Physician&apos;s Handbook
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      .
    </p>
  );
}

function FindingCard({ finding }: { finding: Finding }) {
  const rule = getRule(finding.ruleId);
  const meta = SEVERITY_META[finding.severity];
  return (
    <li
      className={cn("border-l-2 py-1 pl-4", meta.edge)}
      data-testid="finding"
      data-rule={rule.id}
      data-severity={finding.severity}
    >
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={finding.severity} />
        <span className="text-xs font-semibold text-muted">{TARGET_LABELS[finding.target]}</span>
      </div>
      <h3 className="mt-2 text-lg">{rule.title}</h3>
      <p className="mt-1 text-sm text-ink/90">{finding.message}</p>
      <p className="mt-2 text-sm">
        <span className="font-semibold">Fix: </span>
        {rule.fix}
      </p>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer font-semibold text-primary">
          What the guidance says
        </summary>
        <p className="mt-1 text-ink/85">{rule.summary}</p>
      </details>
      <div className="mt-3 border-t border-line/60 pt-2 text-xs text-muted" data-testid="citation">
        <a
          href={rule.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-start gap-1 font-semibold"
        >
          <ExternalLink aria-hidden className="mt-0.5 size-3 shrink-0" />
          <span>
            {rule.source}, {rule.section}
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        {rule.alsoSee.length > 0 && (
          <p className="mt-1">
            Also:{" "}
            {rule.alsoSee.map((c, i) => (
              <span key={`${c.sourceId}-${c.section}`}>
                {i > 0 && "; "}
                <a href={c.url} target="_blank" rel="noreferrer">
                  {SOURCES[c.sourceId].title.split(",")[0]}, {c.section}
                </a>
              </span>
            ))}
          </p>
        )}
        <p className="mt-1 font-mono">{rule.id}</p>
      </div>
    </li>
  );
}

export function FindingsPanel({ result }: { result: Evaluation }) {
  if (result.empty) {
    return (
      <section aria-labelledby="findings-title" className="card p-5 sm:p-6" data-testid="findings">
        <h2 id="findings-title" className="text-2xl">
          Findings, fixes and citations
        </h2>
        <p className="mt-2 text-sm text-muted">
          Start typing in Part I, or load a synthetic example. Findings update as you type.
        </p>
        <VerifiedStamp className="mt-4" />
      </section>
    );
  }
  const total = result.findings.length;
  return (
    <section aria-labelledby="findings-title" className="card p-5 sm:p-6" data-testid="findings">
      <h2 id="findings-title" className="text-2xl">
        Findings, fixes and citations
      </h2>
      <p className="mt-1 text-sm text-muted">
        Each note in the margin above, in full: what to change and where the guidance says so.
      </p>
      <p className="sr-only" aria-live="polite">
        {total === 0
          ? "No findings."
          : SEVERITIES.map((s) => `${result.counts[s]} ${SEVERITY_META[s].plural}`).join(", ")}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Summary">
        {SEVERITIES.map((s) => (
          <li key={s}>
            <span
              className={cn(
                "smallcaps inline-flex items-center gap-1.5 rounded-sm border px-2 py-1",
                SEVERITY_META[s].badge,
              )}
              data-testid={`count-${s}`}
            >
              {result.counts[s]}{" "}
              {result.counts[s] === 1
                ? SEVERITY_META[s].label.toLowerCase()
                : SEVERITY_META[s].plural}
            </span>
          </li>
        ))}
      </ul>
      {total === 0 ? (
        <p className="mt-4 flex items-start gap-2 rounded border-l-2 border-ok bg-ok-soft p-3 text-sm text-ink">
          <BadgeCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-ok" />
          No findings against the rules checked. That is not a confirmation that the cause is right:
          the cause of death remains your medical opinion.
        </p>
      ) : (
        <ol className="mt-5 space-y-5">
          {result.findings.map((f) => (
            <FindingCard key={f.key} finding={f} />
          ))}
        </ol>
      )}
      {result.notes.length > 0 && (
        <div className="mt-4 space-y-2">
          {result.notes.map((n) => {
            const p = ACCEPTED_PRACTICES.find((x) => x.id === n.practiceId);
            if (!p) return null;
            return (
              <p
                key={n.key}
                className="flex items-start gap-2 rounded border-l-2 border-ok bg-ok-soft p-3 text-sm text-ink"
                data-testid="note"
              >
                <BadgeCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-ok" />
                <span>
                  <strong>{p.title}</strong> (“{n.matched}”, {TARGET_LABELS[n.target]}). {p.summary}{" "}
                  <a href={p.url} target="_blank" rel="noreferrer" className="text-xs">
                    {p.source.split(",")[0]}, {p.section}
                  </a>
                </span>
              </p>
            );
          })}
        </div>
      )}
      <VerifiedStamp className="mt-4" />
    </section>
  );
}
