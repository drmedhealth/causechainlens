"use client";

import { KeyRound, Loader2, RotateCcw, Sparkles, Square } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

import { CopyButton } from "@/components/ui/CopyButton";
import { Notice } from "@/components/ui/Notice";
import { RichText } from "@/components/ui/RichText";
import { EXPLAIN_SYSTEM_PROMPT, explainMessages, explainPayload } from "@/lib/ai/prompts";
import { PROVIDER_META } from "@/lib/ai/registry";
import { CLINICIAN_NOTICE } from "@/lib/config/site";
import type { Evaluation } from "@/lib/engine/engine";
import { markdownToPlainText } from "@/lib/format/blocks";
import { selectIsProviderReady, useSettingsStore } from "@/stores/settingsStore";
import { useWorksheetStore } from "@/stores/worksheetStore";

import { KeyNeededCard } from "./KeyNeeded";
import { StreamOutput } from "./StreamOutput";
import { useAiRunner } from "./useAiRunner";

/**
 * Optional BYOK explanation. Sends only the structured worksheet and the checker's findings
 * (shown below before sending), never anything else. The model may suggest wording and ask
 * questions; it cannot change a finding and never decides a cause or manner of death.
 */
export function AiExplain({ result }: { result: Evaluation }) {
  const ws = useWorksheetStore((s) => s.ws);
  const run = useWorksheetStore((s) => s.explanation);
  const update = useWorksheetStore((s) => s.updateExplanation);
  const ready = useSettingsStore(selectIsProviderReady);
  const keysLoaded = useSettingsStore((s) => s.keysLoaded);
  const provider = useSettingsStore((s) => s.activeProvider);
  const model = useSettingsStore((s) => s.providers[s.activeProvider].model);
  const [includeNarrative, setIncludeNarrative] = useState(false);
  const runner = useAiRunner();
  const hintId = useId();

  const busy = run.status === "connecting" || run.status === "streaming";
  const options = { includeInjuryNarrative: includeNarrative };
  const payload = JSON.stringify(explainPayload(ws, result, options), null, 2);
  const canRun = ready && !result.empty && !busy;

  const start = () =>
    void runner.run({
      system: EXPLAIN_SYSTEM_PROMPT,
      messages: explainMessages(ws, result, options),
      sourceText: payload,
      update,
    });

  return (
    <section aria-labelledby="ai-title" className="card space-y-4 p-5" data-testid="ai-explain">
      <h2 id="ai-title" className="flex items-center gap-2 text-xl">
        <Sparkles aria-hidden className="size-5 text-primary" /> Optional: explain and suggest
        wording
      </h2>
      <p className="text-sm text-muted">
        An AI model you choose explains the findings, offers wording options and asks clarifying
        questions. It never decides a cause or manner of death and cannot change the findings.
      </p>

      {keysLoaded && !ready && <KeyNeededCard />}

      <details className="rounded-2xl border border-line/30 p-3 text-sm">
        <summary className="cursor-pointer font-semibold">Exactly what would be sent</summary>
        <p className="mt-2 text-xs text-muted">
          The structured worksheet and findings below, plus fixed instructions. No names or dates
          exist in the worksheet to send.
        </p>
        <pre className="mt-2 max-h-64 overflow-auto rounded-xl bg-surface-2 p-3 font-mono text-[11px] whitespace-pre-wrap">
          {payload}
        </pre>
      </details>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-primary"
          checked={includeNarrative}
          onChange={(e) => setIncludeNarrative(e.target.checked)}
        />
        <span>Also send the item 43 injury description (free text). Off by default.</span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        {busy ? (
          <button type="button" className="btn-outline" onClick={runner.cancel}>
            <Square aria-hidden className="size-4" /> Stop
          </button>
        ) : (
          <button
            type="button"
            className="btn-primary"
            disabled={!canRun}
            aria-describedby={!ready ? hintId : undefined}
            onClick={start}
            data-testid="ai-run"
          >
            {run.status === "connecting" ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <Sparkles aria-hidden className="size-4" />
            )}
            Explain with {PROVIDER_META[provider].label}
          </button>
        )}
        <span className="text-xs text-muted">Model: {model}</span>
        {!ready && (
          <p id={hintId} className="inline-flex items-center gap-1.5 text-sm font-semibold">
            <KeyRound aria-hidden className="size-4 text-primary" />
            <Link href="/settings" className="underline underline-offset-2">
              Add an AI key first
            </Link>
          </p>
        )}
      </div>

      {run.status === "error" && run.error && (
        <Notice tone="danger" title={run.error.message} role="alert">
          {run.error.hint && <p>{run.error.hint}</p>}
          <button type="button" className="btn-outline mt-2 btn-sm" onClick={start}>
            <RotateCcw aria-hidden className="size-4" /> Try again
          </button>
        </Notice>
      )}

      {busy && <StreamOutput status={run.status} text={run.text} />}

      <div aria-live="polite">
        {run.status === "done" && (
          <div className="space-y-3" data-testid="ai-output">
            <Notice tone="info" title="Review before using">
              {CLINICIAN_NOTICE} AI output may be wrong; the findings above are the checker&apos;s.
            </Notice>
            <div className="rounded-2xl border border-primary/25 bg-surface p-4">
              <RichText text={run.text} />
            </div>
            <CopyButton value={markdownToPlainText(run.text)} label="explanation" />
          </div>
        )}
      </div>
    </section>
  );
}
