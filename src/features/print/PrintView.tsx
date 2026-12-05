"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { getRule } from "@/data/rules";
import { RULES_VERIFIED_ON, SOURCES } from "@/data/sources";
import { useEvaluation } from "@/features/worksheet/useEvaluation";
import { useIsClient } from "@/hooks/useIsClient";
import { AFFILIATION_NOTICE } from "@/lib/config/site";
import { TARGET_LABELS } from "@/lib/engine/engine";
import {
  LINE_KEYS,
  MANNERS,
  PREGNANCY_OPTIONS,
  TOBACCO_OPTIONS,
  TRANSPORT_OPTIONS,
} from "@/lib/worksheet/types";
import { useWorksheetStore } from "@/stores/worksheetStore";

function Box({ checked, label }: { checked: boolean; label: string }) {
  return (
    <span className="mr-3 inline-flex items-center gap-1">
      <span className="cert-box inline-flex size-3.5 items-center justify-center text-[10px] leading-none font-bold">
        {checked ? "X" : ""}
      </span>
      {label}
    </span>
  );
}

function Item({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className="cert-box p-2 text-[12px]">
      <p className="font-bold uppercase">
        {n}. {title}
      </p>
      <div className="mt-1">{children}</div>
    </div>
  );
}

/**
 * Print-friendly page laid out like the cause-of-death section (items 31 to 44) of the 2003 U.S.
 * Standard Certificate of Death, followed by the findings with citations. A worksheet for the
 * certifier, clearly marked as not an official form.
 */
export function PrintView() {
  const ws = useWorksheetStore((s) => s.ws);
  const result = useEvaluation();
  const client = useIsClient();
  const yes = (v: string) => v === "yes";
  const no = (v: string) => v === "no";

  return (
    <div className="container-page py-8">
      <div className="no-print mb-6 flex flex-wrap gap-3">
        <Link href="/worksheet" className="btn-outline">
          <ArrowLeft aria-hidden className="size-4" /> Back to the worksheet
        </Link>
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          <Printer aria-hidden className="size-4" /> Print
        </button>
      </div>

      {client && result.empty && (
        <p className="no-print mb-6 rounded-2xl bg-sun-soft p-4 text-sm">
          The worksheet is empty. Fill it in on the worksheet page (it stays in this tab&apos;s
          memory), then come back here.
        </p>
      )}

      <article
        className="print-sheet mx-auto max-w-4xl rounded-3xl bg-surface p-3 text-ink shadow-soft sm:p-6"
        data-testid="print-sheet"
      >
        <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
          <h1 className="text-lg uppercase">Cause of death · worksheet</h1>
          <p className="text-[11px]">
            Draft for the certifier · not an official form · laid out after the U.S. Standard
            Certificate of Death (Rev. 11/2003)
          </p>
        </header>

        <div className="cert-box p-2 text-[12px]">
          <p className="font-bold">
            32. PART I. Enter the chain of events (diseases, injuries, or complications) that
            directly caused the death. Do not enter terminal events such as cardiac arrest,
            respiratory arrest, or ventricular fibrillation without showing the etiology. Do not
            abbreviate. Enter only one cause on a line.
          </p>
          <table className="mt-2 w-full border-collapse">
            <thead>
              <tr className="text-left text-[11px]">
                <th className="w-6" />
                <th className="font-semibold">Condition</th>
                <th className="w-24 font-semibold sm:w-40">Approximate interval: onset to death</th>
              </tr>
            </thead>
            <tbody>
              {LINE_KEYS.map((key) => {
                const line = ws.partI[key];
                const isU = result.underlying?.line === key;
                return (
                  <tr key={key} className="align-bottom">
                    <td className="py-1 font-bold">{key}.</td>
                    <td className="cert-line py-1">
                      {line.text}
                      {isU && (
                        <span className="ml-2 text-[10px] font-bold">
                          (underlying cause as entered)
                        </span>
                      )}
                      <p className="text-[10px] text-muted">
                        {key === "a"
                          ? "Immediate cause (final disease or condition resulting in death)"
                          : "Due to (or as a consequence of)"}
                      </p>
                    </td>
                    <td className="cert-line py-1 pl-2">{line.interval}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 font-bold">
            PART II. Enter other significant conditions contributing to death but not resulting in
            the underlying cause given in Part I.
          </p>
          <p className="cert-line min-h-6 py-1">{ws.partII}</p>
        </div>

        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Item n="31" title="Was medical examiner or coroner contacted?">
            <Box checked={yes(ws.meContacted)} label="Yes" />
            <Box checked={no(ws.meContacted)} label="No" />
          </Item>
          <Item n="33" title="Was an autopsy performed?">
            <Box checked={yes(ws.autopsy)} label="Yes" />
            <Box checked={no(ws.autopsy)} label="No" />
          </Item>
          <Item n="34" title="Were autopsy findings available to complete the cause of death?">
            <Box checked={yes(ws.autopsyAvailable)} label="Yes" />
            <Box checked={no(ws.autopsyAvailable)} label="No" />
          </Item>
          <Item n="35" title="Did tobacco use contribute to death?">
            {TOBACCO_OPTIONS.map((o) => (
              <Box key={o.value} checked={ws.tobacco === o.value} label={o.label} />
            ))}
          </Item>
          <Item n="36" title="If female">
            <div className="grid gap-0.5">
              {PREGNANCY_OPTIONS.map((o) => (
                <Box key={o.value} checked={ws.pregnancy === o.value} label={o.label} />
              ))}
            </div>
          </Item>
          <Item n="37" title="Manner of death">
            <div className="grid grid-cols-2 gap-0.5">
              {MANNERS.map((o) => (
                <Box key={o.value} checked={ws.manner === o.value} label={o.label} />
              ))}
            </div>
          </Item>
        </div>

        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <Item n="40" title="Place of injury">
            <p className="cert-line min-h-5">{ws.injury.place}</p>
          </Item>
          <Item n="41" title="Injury at work?">
            <Box checked={yes(ws.injury.atWork)} label="Yes" />
            <Box checked={no(ws.injury.atWork)} label="No" />
          </Item>
          <Item n="43" title="Describe how injury occurred">
            <p className="cert-line min-h-5">{ws.injury.howOccurred}</p>
          </Item>
          <Item n="44" title="If transportation injury, specify">
            {TRANSPORT_OPTIONS.map((o) => (
              <Box key={o.value} checked={ws.injury.transport === o.value} label={o.label} />
            ))}
            {ws.injury.transport === "other" && <span>{ws.injury.transportOther}</span>}
          </Item>
        </div>
        <p className="mt-1 text-[10px] text-muted">
          Items 38, 39 and 42 (date, time and address of injury) and all decedent identifiers are
          intentionally not collected by this tool.
        </p>

        <section className="mt-5 break-inside-avoid-page">
          <h2 className="text-base">
            Findings ({result.counts.error} errors, {result.counts.warning} warnings,{" "}
            {result.counts.suggestion} suggestions)
          </h2>
          {result.findings.length === 0 ? (
            <p className="mt-1 text-[12px]">No findings against the rules checked.</p>
          ) : (
            <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-[12px]">
              {result.findings.map((f) => {
                const rule = getRule(f.ruleId);
                return (
                  <li key={f.key}>
                    <strong>
                      [{f.severity.toUpperCase()}] {TARGET_LABELS[f.target]}: {rule.title}.
                    </strong>{" "}
                    {f.message} Fix: {rule.fix}{" "}
                    <span className="text-muted">
                      Source: {rule.source}, {rule.section} ({rule.id}).
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
        <footer className="mt-4 border-t border-ink/40 pt-2 text-[10px] leading-relaxed">
          Rules data verified on {RULES_VERIFIED_ON}. Confirm against {SOURCES.hb2023.url}. The
          certifier decides the cause and manner of death and is legally responsible.{" "}
          {AFFILIATION_NOTICE}
        </footer>
      </article>
    </div>
  );
}
