import Link from "next/link";
import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { SOURCES, type SourceId } from "@/data/sources";
import { AFFILIATION_NOTICE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Learn the principles",
  description:
    "The principles of writing a cause-of-death statement, in plain words, with links to the NCHS handbooks and pages they come from.",
  alternates: { canonical: "/learn" },
};

function Cite({ id, section }: { id: SourceId; section: string }) {
  const s = SOURCES[id];
  return (
    <p className="mt-2 text-xs text-muted">
      Source:{" "}
      <a href={s.url} target="_blank" rel="noreferrer">
        {s.title}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      , {section}.
    </p>
  );
}

const PRINCIPLES: readonly {
  title: string;
  body: string[];
  cite: { id: SourceId; section: string };
}[] = [
  {
    title: "The certificate records your opinion of a causal sequence",
    body: [
      "The cause-of-death section is a statement of medical opinion. It should be based on what you know of the person and the circumstances, and it can be stated with qualifiers such as “probable” when you are not certain.",
      "Its main purpose is the chain of events: each condition leading to the next, ending in death.",
    ],
    cite: { id: "hb2023", section: "pp. 7 to 9 and 14" },
  },
  {
    title: "Part I: one condition per line, most recent first",
    body: [
      "Line a holds the immediate cause, the final disease, injury or complication. Each line below holds the condition that caused the one above it, read as “due to (or as a consequence of)”.",
      "Use only as many lines as the sequence needs. Do not skip lines, and add lines rather than putting two conditions on one.",
    ],
    cite: { id: "hb2023", section: "pp. 9 and 12" },
  },
  {
    title: "The underlying cause goes on the lowest line used",
    body: [
      "NCHS defines the underlying cause as the disease or injury that started the train of events leading directly to death, or the circumstances of the accident or violence that produced the fatal injury. It is the most important entry for public-health statistics.",
      "If a sequence is reported in an implausible order, NCHS coding may select a different underlying cause from the one entered last.",
    ],
    cite: { id: "hb2023", section: "pp. 8 and 12" },
  },
  {
    title: "Mechanisms are not causes",
    body: [
      "Terminal events such as cardiac arrest, respiratory arrest or ventricular fibrillation describe how a person died, not why. They should not appear without the disease that produced them, and never as the underlying cause.",
      "The same applies to organ failure, sepsis, pneumonia and similar processes: name what caused them. “Old age” and similar terms on their own say nothing about the cause.",
    ],
    cite: { id: "hb2023", section: "pp. 11 and 31 to 32" },
  },
  {
    title: "Be specific",
    body: [
      "Give the primary site and type of a cancer, the type of a stroke or dementia, the type of diabetes, the organism of an infection when known, and the named drugs in a poisoning.",
      "Do not use abbreviations; they can be misread or stand for several things.",
    ],
    cite: { id: "hb2023", section: "pp. 7 and 11" },
  },
  {
    title: "Intervals",
    body: [
      "Give an approximate interval from onset to death for every line, in minutes, hours, days, months or years. “Unknown” is acceptable when it truly is. Conditions lower in the chain began at the same time as, or before, the ones above them.",
    ],
    cite: { id: "hb2023", section: "p. 13" },
  },
  {
    title: "Part II: contributing, not causing",
    body: [
      "Part II lists other significant conditions that contributed to death but did not lead to the underlying cause in Part I. It is not a place to continue the Part I sequence.",
    ],
    cite: { id: "hb2023", section: "p. 14" },
  },
  {
    title: "Manner of death and the medical examiner or coroner",
    body: [
      "Manner is Natural only when the death was due entirely to disease. Any injury or poisoning in the chain, however remote, generally means the death must be reported to the medical examiner or coroner, who may then certify it.",
      "Manner can be marked Pending investigation while results are awaited, and Could not be determined only after investigation.",
    ],
    cite: { id: "mehb2003", section: "pp. 19 to 23" },
  },
  {
    title: "The checkboxes matter",
    body: [
      "Items 33 and 34 record whether an autopsy was performed and whether its findings were available. Item 35 asks whether tobacco use contributed. Item 36 records pregnancy status for female decedents, which NCHS uses to identify maternal deaths.",
    ],
    cite: { id: "hb2023", section: "pp. 41 to 43" },
  },
];

export default function LearnPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Learn"
        title="Writing a clear cause-of-death statement"
        lead={`The principles behind the checker, in our own words, with the pages they come from. Always read the official handbooks and your state's instructions. ${AFFILIATION_NOTICE}`}
      />
      <div className="container-page py-14">
        <ol className="max-w-3xl space-y-10">
          {PRINCIPLES.map((p, i) => (
            <li key={p.title} className="grid gap-4 sm:grid-cols-[3rem_1fr]">
              <span aria-hidden className="font-display text-3xl text-primary">
                {i + 1}.
              </span>
              <div>
                <h2 className="text-2xl">{p.title}</h2>
                {p.body.map((para) => (
                  <p key={para.slice(0, 32)} className="mt-3 leading-relaxed text-ink/90">
                    {para}
                  </p>
                ))}
                <Cite id={p.cite.id} section={p.cite.section} />
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-14 max-w-3xl border-t border-line/70 pt-8 dark:border-line">
          <p className="text-ink/90">
            See these principles applied in the{" "}
            <Link href="/examples">before-and-after examples</Link>, or check a draft in the{" "}
            <Link href="/worksheet">worksheet</Link>. The full list of rules and their citations is
            on the <Link href="/coverage">coverage page</Link>.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
