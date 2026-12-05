"use client";

import { Eraser, FileDown, Printer } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { CopyButton } from "@/components/ui/CopyButton";
import { Switch } from "@/components/ui/Switch";
import { EXAMPLES, exampleById } from "@/data/examples";
import { AiExplain } from "@/features/ai/AiExplain";
import { worksheetToText } from "@/lib/worksheet/text";
import { useWorksheetStore } from "@/stores/worksheetStore";

import { FindingsPanel } from "./FindingsPanel";
import { UnderlyingCause } from "./UnderlyingCause";
import { useEvaluation } from "./useEvaluation";
import { WorksheetForm } from "./WorksheetForm";

function Toolbar() {
  const load = useWorksheetStore((s) => s.load);
  const reset = useWorksheetStore((s) => s.reset);
  const keepSession = useWorksheetStore((s) => s.keepSession);
  const setKeepSession = useWorksheetStore((s) => s.setKeepSession);
  const loaded = useWorksheetStore((s) => s.loadedExample);
  const [choice, setChoice] = useState(EXAMPLES[0]?.id ?? "");

  return (
    <div className="card grid gap-4 p-5 sm:p-6 md:grid-cols-[1fr_auto] md:items-end">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 sm:max-w-xs">
          <label htmlFor="example" className="label">
            Try a synthetic example
          </label>
          <select
            id="example"
            className="input"
            value={choice}
            onChange={(e) => setChoice(e.target.value)}
          >
            {EXAMPLES.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title.replace(/[“”]/g, "")}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          className="btn-primary"
          data-testid="load-example"
          onClick={() => {
            const ex = exampleById(choice);
            if (!ex) return;
            load(ex.before, ex.id);
            toast.success("Example loaded (synthetic, first draft)");
          }}
        >
          <FileDown aria-hidden className="size-4" /> Load example
        </button>
        <button
          type="button"
          className="btn-outline"
          onClick={() => {
            reset();
            toast.success("Worksheet cleared");
          }}
        >
          <Eraser aria-hidden className="size-4" /> Clear
        </button>
      </div>
      <div className="md:max-w-xs">
        <Switch
          id="keep-session"
          checked={keepSession}
          onChange={setKeepSession}
          label="Keep this session"
          description="Off by default. Keeps the draft in this tab's sessionStorage until the tab closes."
        />
      </div>
      {loaded && (
        <p className="text-xs text-muted md:col-span-2">
          Loaded synthetic example: {exampleById(loaded)?.scenario}
        </p>
      )}
    </div>
  );
}

function Outputs() {
  const ws = useWorksheetStore((s) => s.ws);
  const result = useEvaluation();
  return (
    <section aria-labelledby="outputs-title" className="card p-5">
      <h2 id="outputs-title" className="text-xl">
        Copy or print
      </h2>
      <p className="mt-1 text-sm text-muted">
        Plain text with every finding and its citation, or a page laid out like the certificate
        section. Transfer to the official form or EDRS yourself.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" data-testid="outputs">
        <CopyButton
          value={worksheetToText(ws, result)}
          label="worksheet text"
          text="Copy as worksheet text"
        />
        <Link href="/print" className="btn-outline btn-sm">
          <Printer aria-hidden className="size-4" /> Print view
        </Link>
      </div>
    </section>
  );
}

export function WorksheetView() {
  const result = useEvaluation();
  return (
    <div className="container-page space-y-6 py-10">
      <Toolbar />
      <UnderlyingCause result={result} />
      <WorksheetForm result={result} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <FindingsPanel result={result} />
        <div className="space-y-6">
          <Outputs />
          <AiExplain result={result} />
        </div>
      </div>
    </div>
  );
}
