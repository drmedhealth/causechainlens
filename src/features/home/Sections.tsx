import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  Gavel,
  Link2,
  Lock,
  PenLine,
  Printer,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";

import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { CATEGORY_LABELS, RULES, type RuleCategory } from "@/data/rules";
import { RULES_VERIFIED_ON } from "@/data/sources";
import { AFFILIATION_NOTICE } from "@/lib/config/site";

const CATEGORY_BLURB: Readonly<Record<RuleCategory, string>> = {
  structure:
    "Line a filled, no skipped lines, one condition per line, intervals present and in a plausible order, Part II not continuing the chain.",
  terms:
    "Terminal events such as cardiac arrest, “old age”, organ failure without its cause, processes NCHS says need an etiology, and abbreviations.",
  specificity:
    "Cancer primary site, stroke and dementia type, diabetes type, organism, named drugs, prematurity, complications of care.",
  manner:
    "Injury or poisoning wording with manner “Natural”, conditions that may need medical examiner or coroner referral, and the injury items.",
  items:
    "Autopsy, tobacco and pregnancy checkboxes, cross-checked against sex, age and the causes entered.",
};

export function WhatItChecks() {
  const categories = Object.keys(CATEGORY_LABELS) as RuleCategory[];
  return (
    <section aria-labelledby="checks-title" className="container-page py-20">
      <Reveal>
        <span className="eyebrow">What it checks</span>
        <h2 id="checks-title" className="section-title mt-4">
          {RULES.length} rules, each tied to a page of the guidance
        </h2>
        <p className="section-sub">
          The checker is deterministic: the same draft always gives the same findings, and every
          finding names the document and section it comes from. Rules data verified on{" "}
          {RULES_VERIFIED_ON}.
        </p>
      </Reveal>
      <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <StaggerItem key={cat} className="card p-6">
            <p className="smallcaps text-primary">
              {RULES.filter((r) => r.category === cat).length} rules
            </p>
            <h3 className="mt-2 text-xl">{CATEGORY_LABELS[cat]}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{CATEGORY_BLURB[cat]}</p>
          </StaggerItem>
        ))}
        <StaggerItem className="card border-sun/60 bg-sun-soft p-6">
          <p className="smallcaps text-ink">Not attempted</p>
          <h3 className="mt-2 text-xl">ICD-10 coding</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/85">
            NCHS selects and codes the underlying cause with its own automated rules. CauseChainLens
            shows the line you entered as underlying and links out for code lookup; it does not
            code.
          </p>
        </StaggerItem>
      </Stagger>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    {
      icon: PenLine,
      title: "Draft the section",
      text: "Part I lines a to d with intervals, Part II, manner, and the checkboxes, laid out like the certificate. Or load a synthetic example.",
    },
    {
      icon: ClipboardCheck,
      title: "Read the findings",
      text: "Errors, warnings and suggestions, each with the line it applies to, a fix and its citation. The underlying cause you entered is highlighted.",
    },
    {
      icon: Printer,
      title: "Copy or print",
      text: "Copy the worksheet with its findings as plain text, or print a page laid out like the cause-of-death section, then complete the official record.",
    },
  ];
  return (
    <section
      aria-labelledby="how-title"
      className="border-y border-line/70 bg-surface dark:border-line"
    >
      <div className="container-page py-20">
        <Reveal>
          <span className="eyebrow">How it works</span>
          <h2 id="how-title" className="section-title mt-4">
            Three steps
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} as="li" delay={i * 0.08} className="card p-6">
              <span className="inline-flex size-11 items-center justify-center rounded border border-rule text-primary">
                <Icon aria-hidden className="size-5" />
              </span>
              <h3 className="mt-4 text-lg">
                <span className="mr-2 font-display text-primary">{i + 1}.</span>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function BeforeAfterTeaser() {
  return (
    <section aria-labelledby="teaser-title" className="container-page py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <span className="eyebrow">Before and after</span>
          <h2 id="teaser-title" className="section-title mt-4">
            “Cardiac arrest” is how a person died, not why
          </h2>
          <p className="section-sub">
            NCHS asks certifiers not to enter terminal events without the disease that caused them.
            The examples gallery shows ten synthetic drafts and one acceptable rewrite of each, with
            the rule that applies.
          </p>
          <Link href="/examples" className="btn-primary mt-6">
            See the examples <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="grid gap-4 sm:grid-cols-2">
          <div className="card p-5">
            <p className="smallcaps text-danger">Before</p>
            <p className="mt-3 text-sm">
              <span className="font-mono text-muted">a.</span> Cardiac arrest
            </p>
            <p className="mt-4 border-l-2 border-danger bg-danger-soft px-3 py-2 text-xs font-medium text-danger">
              Error: terminal event as the underlying cause
            </p>
          </div>
          <div className="card p-5">
            <p className="smallcaps text-ok">After</p>
            <ol className="mt-3 space-y-1 text-sm">
              <li>
                <span className="font-mono text-muted">a.</span> Acute myocardial infarction
              </li>
              <li>
                <span className="font-mono text-muted">b.</span> Coronary artery thrombosis
              </li>
              <li className="rounded-lg bg-sun-soft px-1">
                <span className="font-mono text-muted">c.</span> Atherosclerotic coronary artery
                disease
              </li>
            </ol>
            <p className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Link2 aria-hidden className="size-3.5" /> Line c is the underlying cause
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ForWhom() {
  const people = [
    {
      icon: Stethoscope,
      title: "Attending physicians",
      text: "Hospitalists, primary care and hospice.",
    },
    {
      icon: Gavel,
      title: "Medical examiners and coroners",
      text: "Injury, poisoning and pending cases.",
    },
    {
      icon: BookOpenCheck,
      title: "Residents and educators",
      text: "Learn the principles with worked examples.",
    },
  ];
  return (
    <section aria-labelledby="who-title" className="container-page pb-20">
      <Reveal>
        <h2 id="who-title" className="section-title">
          Who it is for
        </h2>
      </Reveal>
      <Stagger className="mt-8 grid gap-4 md:grid-cols-3">
        {people.map(({ icon: Icon, title, text }) => (
          <StaggerItem key={title} className="card flex gap-4 p-5">
            <Icon aria-hidden className="mt-1 size-6 shrink-0 text-primary" />
            <div>
              <h3 className="text-lg">{title}</h3>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

export function PrivacyBand() {
  return (
    <section aria-labelledby="privacy-title" className="bg-navy text-on-navy">
      <div className="container-page grid gap-8 py-16 md:grid-cols-[1fr_1.2fr] md:items-center">
        <div>
          <Lock aria-hidden className="size-8 text-sun" />
          <h2 id="privacy-title" className="mt-4 text-3xl text-on-navy">
            No decedent identifiers
          </h2>
        </div>
        <ul className="space-y-3 text-sm leading-relaxed text-on-navy/85">
          <li>
            The worksheet asks for no name, date of birth, dates of death or injury, or address. Age
            and sex are used only by the pregnancy and infant rules.
          </li>
          <li>
            Nothing is stored by default. An optional “Keep this session” uses this tab&apos;s
            sessionStorage only. There are no analytics on what you type.
          </li>
          <li>
            The optional AI explanation sends only the structured worksheet and findings, shown to
            you first, to the provider you choose with your own key.
          </li>
        </ul>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="container-page py-20 text-center">
      <Reveal>
        <FileText aria-hidden className="mx-auto size-10 text-primary" />
        <h2 className="section-title mx-auto mt-4 max-w-2xl">
          The certifier decides. The guidance should be one click away.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted">{AFFILIATION_NOTICE}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/worksheet" className="btn-primary btn-lg">
            Open the worksheet <ArrowRight aria-hidden className="size-5" />
          </Link>
          <Link href="/learn" className="btn-outline btn-lg">
            Learn the principles
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
