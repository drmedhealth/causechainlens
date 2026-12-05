import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { CATEGORY_LABELS, RULES, type RuleCategory } from "@/data/rules";
import { ICD_LOOKUP_URL, RULES_VERIFIED_ON, SOURCE_IDS, SOURCES } from "@/data/sources";
import { SeverityBadge } from "@/features/worksheet/severity";
import { AFFILIATION_NOTICE, SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Coverage and sources",
  description:
    "Every rule CauseChainLens checks, the NCHS documents and pages it cites, the date the rules were verified, and what is deliberately not covered.",
  alternates: { canonical: "/coverage" },
};

const CATEGORIES = Object.keys(CATEGORY_LABELS) as RuleCategory[];

const GAPS: readonly { title: string; text: string }[] = [
  {
    title: "ICD-10 coding and underlying-cause selection",
    text: "NCHS codes every condition and selects the underlying cause with its own automated rules, which can differ from the line the certifier entered last. CauseChainLens shows the line you entered and links out for code lookup; it does not code.",
  },
  {
    title: "State requirements",
    text: "States can add items, change wording, set their own medical examiner or coroner referral rules and run their own electronic registration systems. Only national NCHS guidance is checked.",
  },
  {
    title: "Whether the cause is medically right",
    text: "The checker reads wording and structure. It cannot know whether a chain is clinically correct, complete or the most likely explanation. That is the certifier's opinion.",
  },
  {
    title: "Spelling, synonyms and brand names",
    text: "Terms are matched against fixed lists. Misspellings, unusual synonyms and drug brand names may not be recognised, and a listed word used in an unusual way may be flagged when it is acceptable.",
  },
  {
    title: "Items not collected",
    text: "Decedent identifiers and items 38, 39 and 42 (date, time and location of injury) are left out on purpose, so rules about them are not checked.",
  },
  {
    title: "Fetal deaths and other forms",
    text: "Only the cause-of-death section of the 2003 U.S. Standard Certificate of Death is modelled, not the Report of Fetal Death or state variants.",
  },
];

export default function CoveragePage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Coverage"
        title="What is checked, and against what"
        lead={`${RULES.length} rules across ${CATEGORIES.length} categories, each citing an NCHS document and page. Rules data verified on ${RULES_VERIFIED_ON}. ${AFFILIATION_NOTICE}`}
      />
      <div className="container-page space-y-16 py-14">
        <section aria-labelledby="counts-title">
          <h2 id="counts-title" className="section-title">
            Rules by category
          </h2>
          <dl className="mt-6 grid gap-px overflow-hidden rounded-md border border-line/70 bg-line/70 sm:grid-cols-3 lg:grid-cols-5 dark:border-line dark:bg-line">
            {CATEGORIES.map((cat) => (
              <div key={cat} className="bg-surface p-4">
                <dt className="smallcaps text-muted">{CATEGORY_LABELS[cat]}</dt>
                <dd className="mt-1 font-display text-3xl" data-testid={`coverage-count-${cat}`}>
                  {RULES.filter((r) => r.category === cat).length}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {CATEGORIES.map((cat) => (
          <section key={cat} aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="ruled pb-2 text-2xl">
              {CATEGORY_LABELS[cat]}
            </h2>
            <ul className="divide-y divide-line/60">
              {RULES.filter((r) => r.category === cat).map((rule) => (
                <li key={rule.id} id={rule.id} className="grid gap-2 py-4 md:grid-cols-[9rem_1fr]">
                  <div className="flex flex-wrap items-start gap-2 md:flex-col">
                    <SeverityBadge severity={rule.severity} />
                    <span className="font-mono text-[11px] break-all text-muted">{rule.id}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg">{rule.title}</h3>
                    <p className="mt-1 text-sm text-ink/90">{rule.summary}</p>
                    <p className="mt-2 text-xs text-muted">
                      <a
                        href={rule.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-start gap-1 font-medium"
                      >
                        <ExternalLink aria-hidden className="mt-0.5 size-3 shrink-0" />
                        {rule.source}, {rule.section}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>{" "}
                      · verified {rule.verifiedOn}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="sources-title">
          <h2 id="sources-title" className="section-title">
            Sources
          </h2>
          <p className="section-sub">
            Official U.S. federal documents, public domain. Rule summaries are in our own words.
          </p>
          <ul className="mt-6 divide-y divide-line/60 border-y border-line/60">
            {SOURCE_IDS.map((id) => {
              const s = SOURCES[id];
              return (
                <li key={id} className="py-4" data-testid="source">
                  <a href={s.url} target="_blank" rel="noreferrer" className="font-display text-lg">
                    {s.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <p className="mt-1 text-sm text-muted">
                    {s.publisher} · {s.edition} · verified {s.verifiedOn}
                  </p>
                  <p className="mt-1 text-sm">{s.usedFor}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="gaps-title">
          <h2 id="gaps-title" className="section-title">
            Coverage gaps
          </h2>
          <p className="section-sub">
            Deliberately not covered, or covered only partly. A clean result is not a confirmation
            that the certificate is complete or correct.
          </p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {GAPS.map((g) => (
              <li key={g.title} className="border-l-2 border-sun py-1 pl-4">
                <h3 className="text-lg">{g.title}</h3>
                <p className="mt-1 text-sm text-muted">{g.text}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm">
            For ICD-10 code lookup, use a dedicated tool such as{" "}
            <a href={ICD_LOOKUP_URL} target="_blank" rel="noreferrer">
              icdcodefinder.com
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            .
          </p>
        </section>

        <section aria-labelledby="report-title" className="card p-6">
          <h2 id="report-title" className="text-2xl">
            Found a rule that is wrong or out of date?
          </h2>
          <p className="mt-2 text-sm text-muted">
            Open a Rules correction issue with the rule id, the document, edition and page, and what
            it says. Please use synthetic wording only; never include details of a real death.
          </p>
          <a
            href={`${SITE.repoUrl}/issues/new?template=rules_correction.yml`}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-4"
          >
            Report a rules correction <ExternalLink aria-hidden className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </section>
      </div>
    </PageShell>
  );
}
