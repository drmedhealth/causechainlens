import { ExternalLink, Link2 } from "lucide-react";

import { ICD_LOOKUP_URL, SOURCES } from "@/data/sources";
import type { Evaluation } from "@/lib/engine/engine";

/**
 * Shows the line the certifier entered as the underlying cause (the lowest completed line of
 * Part I) and explains the NCHS definition. It does not select or code the underlying cause the
 * way NCHS's automated system does.
 */
export function UnderlyingCause({ result }: { result: Evaluation }) {
  const u = result.underlying;
  return (
    <section
      aria-labelledby="underlying-title"
      className="card border-t-4 border-t-sun p-5 sm:p-6"
      data-testid="underlying"
    >
      <h2 id="underlying-title" className="flex items-center gap-2 text-2xl">
        <Link2 aria-hidden className="size-5 text-primary" /> Underlying cause as entered
      </h2>
      {u ? (
        <p className="mt-3 rounded-sm border-l-2 border-sun bg-sun-soft p-3 text-ink">
          <span className="smallcaps">Line {u.line}.</span>{" "}
          <span className="font-display text-lg" data-testid="underlying-text">
            {u.text}
          </span>
          {u.interval && <span className="font-mono text-sm text-muted"> · {u.interval}</span>}
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted">Nothing entered in Part I yet.</p>
      )}
      <p className="mt-3 text-sm leading-relaxed text-ink/85">
        NCHS defines the underlying cause as the disease or injury that started the chain of events
        leading directly to death, or the circumstances of the accident or violence that produced
        the fatal injury. It goes on the lowest line used in Part I.{" "}
        <a
          href={SOURCES.hb2023.url}
          target="_blank"
          rel="noreferrer"
          className="text-xs font-semibold"
        >
          Physician&apos;s Handbook (2023), pp. 8 and 12
        </a>
      </p>
      <div className="mt-3 rounded-2xl border border-line/30 p-3 text-xs leading-relaxed text-muted">
        <p>
          <strong className="text-ink">Coverage gap:</strong> CauseChainLens does not assign ICD-10
          codes or apply the NCHS selection rules. NCHS may select a different underlying cause from
          the same entries, for example when a sequence is reported in reverse order.
        </p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          <a
            href={ICD_LOOKUP_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold"
          >
            Look up ICD-10 codes <ExternalLink aria-hidden className="size-3" />
            <span className="sr-only">(opens icdcodefinder.com in a new tab)</span>
          </a>
          <a
            href={SOURCES.writing.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold"
          >
            NCHS cause-of-death guidance <ExternalLink aria-hidden className="size-3" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  );
}
