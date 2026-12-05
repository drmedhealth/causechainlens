"use client";

import { Link2 } from "lucide-react";
import type { ReactNode } from "react";

import { getRule } from "@/data/rules";
import type { Evaluation, Target } from "@/lib/engine/engine";
import { cn } from "@/lib/utils/cn";
import {
  AGE_CAP,
  LINE_KEYS,
  MANNERS,
  PREGNANCY_OPTIONS,
  TOBACCO_OPTIONS,
  TRANSPORT_OPTIONS,
  type LineKey,
} from "@/lib/worksheet/types";
import { useWorksheetStore } from "@/stores/worksheetStore";

import { SEVERITY_META, SeverityBadge } from "./severity";

const LINE_HINT: Readonly<Record<LineKey, string>> = {
  a: "Immediate cause (final disease or condition resulting in death)",
  b: "Due to (or as a consequence of)",
  c: "Due to (or as a consequence of)",
  d: "Due to (or as a consequence of)",
};

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
] as const;

/** The two-column grid: the form field, and a margin for the notes that concern it. */
const ROW = "grid gap-3 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8";

/**
 * Margin annotations: the findings that concern one field, set beside it like an editor's notes.
 * Each carries a severity tag (icon + word, never colour alone). Full fixes and citations are in
 * the notes list below the form.
 */
function MarginNotes({
  result,
  targets,
  id,
}: {
  result: Evaluation;
  targets: readonly Target[];
  id: string;
}) {
  const hits = result.findings.filter((f) => targets.includes(f.target));
  return (
    <aside id={id} aria-label="Notes on this item" className="min-w-0 space-y-2.5 lg:pt-1">
      {hits.map((f) => {
        const rule = getRule(f.ruleId);
        return (
          <div
            key={f.key}
            className={cn(
              "margin-note motion-safe:animate-fade-in",
              SEVERITY_META[f.severity].edge,
            )}
            data-testid="margin-note"
            data-rule={rule.id}
          >
            <SeverityBadge severity={f.severity} />
            <p className="mt-1 font-medium text-ink">{rule.title}</p>
            <p className="mt-0.5 text-[13px] text-muted">{f.message}</p>
          </div>
        );
      })}
    </aside>
  );
}

/** Native radio group styled as ruled options: keyboard and screen-reader behaviour come free. */
function RadioRow<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  describedBy,
  allowClear = true,
}: {
  legend: ReactNode;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T | "";
  onChange: (value: T | "") => void;
  describedBy?: string;
  allowClear?: boolean;
}) {
  return (
    <fieldset className="min-w-0" aria-describedby={describedBy}>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "chip cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary",
              value === o.value && "chip-active",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
        {allowClear && value !== "" && (
          <button
            type="button"
            className="text-xs font-medium text-muted underline underline-offset-2 hover:text-ink"
            onClick={() => onChange("")}
          >
            Clear
          </button>
        )}
      </div>
    </fieldset>
  );
}

/** One item with its margin. */
function Annotated({
  result,
  targets,
  id,
  children,
}: {
  result: Evaluation;
  targets: readonly Target[];
  id: string;
  children: ReactNode;
}) {
  return (
    <div className={ROW}>
      <div className="min-w-0">{children}</div>
      <MarginNotes result={result} targets={targets} id={id} />
    </div>
  );
}

function SectionCard({
  title,
  item,
  children,
  id,
}: {
  title: string;
  item?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section aria-labelledby={id} className="card">
      <header className="ruled flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-4 sm:px-6">
        {item && <span className="smallcaps text-primary">{item}</span>}
        <h2 id={id} className="text-2xl">
          {title}
        </h2>
      </header>
      <div className="space-y-6 p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function WorksheetForm({ result }: { result: Evaluation }) {
  const ws = useWorksheetStore((s) => s.ws);
  const setLine = useWorksheetStore((s) => s.setLine);
  const setField = useWorksheetStore((s) => s.setField);
  const setAge = useWorksheetStore((s) => s.setAge);
  const setInjury = useWorksheetStore((s) => s.setInjury);
  const underlying = result.underlying?.line;
  const filled = (k: LineKey) => ws.partI[k].text.trim() !== "";

  return (
    <div className="space-y-6">
      <SectionCard
        id="part-i-title"
        item="Item 32 · Part I"
        title="Chain of events leading to death"
      >
        <div className={ROW}>
          <p className="text-sm text-muted">
            One condition per line, immediate cause first. Enter the underlying cause (the disease
            or injury that started the sequence) on the lowest line used. Do not enter terminal
            events such as cardiac arrest without their cause. Do not abbreviate.
          </p>
          <MarginNotes result={result} targets={["partI"]} id="notes-partI" />
        </div>
        <div className={cn(ROW, "hidden sm:grid")} aria-hidden="true">
          <div className="grid grid-cols-[1fr_11rem] gap-2 pl-9">
            <span className="smallcaps text-muted">Condition</span>
            <span className="smallcaps text-muted">Interval to death</span>
          </div>
          <span className="smallcaps hidden text-muted lg:block">Margin notes</span>
        </div>
        <ol className="space-y-5">
          {LINE_KEYS.map((key, index) => {
            const isUnderlying = key === underlying;
            const notesId = `notes-${key}`;
            const next = LINE_KEYS[index + 1];
            const drawn = next !== undefined && filled(key) && filled(next);
            return (
              <li key={key} data-testid={`line-${key}`} className={cn(ROW, "relative")}>
                {/* The causal chain: a node per line and a connector drawn down to the next line. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[53px] left-[7px] size-3.5 rounded-full border-2 transition-colors duration-700",
                    isUnderlying
                      ? "border-sun bg-sun"
                      : filled(key)
                        ? "border-primary bg-primary"
                        : "border-rule bg-surface",
                  )}
                />
                {next !== undefined && (
                  <span
                    aria-hidden
                    className="chain-connector absolute top-[67px] left-[13px] h-[calc(100%+1.25rem-14px)] w-0.5 bg-primary"
                    data-drawn={drawn}
                    style={{ transitionDelay: drawn ? `${index * 180}ms` : "0ms" }}
                  />
                )}
                <div
                  className={cn(
                    "min-w-0 rounded py-2 pr-2 pl-9",
                    isUnderlying && "bg-sun-soft/70 dark:bg-sun-soft",
                  )}
                >
                  <div className="mb-1.5 flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="smallcaps text-ink">Line {key}</span>
                    <span className="text-xs text-muted">{LINE_HINT[key]}</span>
                    {isUnderlying && (
                      <span
                        className="smallcaps inline-flex items-center gap-1 rounded-sm bg-sun px-1.5 py-0.5 text-[10.5px] text-sun-ink"
                        data-testid="underlying-badge"
                      >
                        <Link2 aria-hidden className="size-3" /> Underlying cause as entered
                      </span>
                    )}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-[1fr_11rem]">
                    <div>
                      <label htmlFor={`line-${key}-text`} className="sr-only">
                        Part I line {key}: condition
                      </label>
                      <input
                        id={`line-${key}-text`}
                        className="input"
                        value={ws.partI[key].text}
                        maxLength={240}
                        autoComplete="off"
                        spellCheck
                        aria-describedby={notesId}
                        placeholder={key === "a" ? "Final disease, injury or complication" : ""}
                        onChange={(e) => setLine(key, { text: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor={`line-${key}-interval`} className="sr-only">
                        Line {key}: approximate interval, onset to death
                      </label>
                      <input
                        id={`line-${key}-interval`}
                        className="input font-mono text-sm"
                        value={ws.partI[key].interval}
                        maxLength={60}
                        autoComplete="off"
                        aria-describedby={notesId}
                        placeholder="e.g. 3 days"
                        onChange={(e) => setLine(key, { interval: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <MarginNotes result={result} targets={[key]} id={notesId} />
              </li>
            );
          })}
        </ol>
      </SectionCard>

      <SectionCard id="part-ii-title" item="Item 32 · Part II" title="Other significant conditions">
        <Annotated result={result} targets={["partII"]} id="notes-partII">
          <label htmlFor="part-ii" className="label">
            Conditions contributing to death but not resulting in the underlying cause
          </label>
          <textarea
            id="part-ii"
            className="input min-h-20"
            value={ws.partII}
            maxLength={600}
            aria-describedby="notes-partII part-ii-hint"
            onChange={(e) => setField("partII", e.target.value)}
          />
          <p id="part-ii-hint" className="mt-1 text-xs text-muted">
            Separate conditions with commas or semicolons. Do not continue the Part I sequence here.
          </p>
        </Annotated>
      </SectionCard>

      <SectionCard id="items-title" item="Items 31, 33 to 37" title="Manner and checkboxes">
        <Annotated result={result} targets={["item37"]} id="notes-item37">
          <RadioRow
            legend="37. Manner of death"
            name="manner"
            options={MANNERS}
            value={ws.manner}
            onChange={(v) => setField("manner", v)}
            describedBy="notes-item37"
          />
        </Annotated>
        <Annotated result={result} targets={["item31"]} id="notes-item31">
          <RadioRow
            legend="31. Was the medical examiner or coroner contacted?"
            name="me"
            options={YES_NO}
            value={ws.meContacted}
            onChange={(v) => setField("meContacted", v)}
            describedBy="notes-item31"
          />
        </Annotated>
        <Annotated result={result} targets={["item33", "item34"]} id="notes-item33">
          <div className="grid gap-5 sm:grid-cols-2">
            <RadioRow
              legend="33. Was an autopsy performed?"
              name="autopsy"
              options={YES_NO}
              value={ws.autopsy}
              onChange={(v) => setField("autopsy", v)}
              describedBy="notes-item33"
            />
            <RadioRow
              legend="34. Autopsy findings available to complete the cause?"
              name="autopsy-available"
              options={YES_NO}
              value={ws.autopsyAvailable}
              onChange={(v) => setField("autopsyAvailable", v)}
              describedBy="notes-item33"
            />
          </div>
        </Annotated>
        <Annotated result={result} targets={["item35"]} id="notes-item35">
          <RadioRow
            legend="35. Did tobacco use contribute to death?"
            name="tobacco"
            options={TOBACCO_OPTIONS}
            value={ws.tobacco}
            onChange={(v) => setField("tobacco", v)}
            describedBy="notes-item35"
          />
        </Annotated>

        <Annotated result={result} targets={["item36"]} id="notes-item36">
          <div className="border-t border-line/70 pt-5 dark:border-line">
            <p className="font-display text-lg">Decedent</p>
            <p className="mt-1 text-xs text-muted">
              Used only by the pregnancy and infant rules. No name, date of birth or dates are
              collected. Ages of 90 and over are kept as &ldquo;90 or older&rdquo;.
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sex" className="label">
                  Sex
                </label>
                <select
                  id="sex"
                  className="input"
                  value={ws.sex}
                  onChange={(e) => setField("sex", e.target.value as typeof ws.sex)}
                >
                  <option value="">Not given</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
              <div>
                <label htmlFor="age" className="label">
                  Age in years (0 if under 1)
                </label>
                <input
                  id="age"
                  className="input font-mono"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={AGE_CAP}
                  value={ws.ageYears ?? ""}
                  onChange={(e) => setAge(e.target.value === "" ? null : Number(e.target.value))}
                />
              </div>
            </div>
            {ws.sex === "female" || ws.pregnancy !== "" ? (
              <div className="mt-4">
                <label htmlFor="pregnancy" className="label">
                  36. If female, pregnancy status
                </label>
                <select
                  id="pregnancy"
                  className="input"
                  value={ws.pregnancy}
                  aria-describedby="notes-item36"
                  onChange={(e) => setField("pregnancy", e.target.value as typeof ws.pregnancy)}
                >
                  <option value="">Not answered</option>
                  {PREGNANCY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="mt-4 text-xs text-muted">
                36. Pregnancy status appears when the decedent&apos;s sex is female.
              </p>
            )}
          </div>
        </Annotated>
      </SectionCard>

      <SectionCard id="injury-title" item="Items 40, 41, 43, 44" title="Injury">
        <Annotated result={result} targets={["injury"]} id="notes-injury">
          <p className="text-sm text-muted">
            Complete when an injury or poisoning caused or contributed to death, or the manner is
            not Natural. Dates, times and addresses (items 38, 39, 42) are not collected here.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="injury-place" className="label">
                40. Place of injury (general type)
              </label>
              <input
                id="injury-place"
                className="input"
                value={ws.injury.place}
                maxLength={120}
                aria-describedby="notes-injury"
                placeholder="e.g. Decedent's home, construction site"
                onChange={(e) => setInjury({ place: e.target.value })}
              />
            </div>
            <RadioRow
              legend="41. Injury at work?"
              name="at-work"
              options={YES_NO}
              value={ws.injury.atWork}
              onChange={(v) => setInjury({ atWork: v })}
            />
          </div>
          <div className="mt-5">
            <label htmlFor="injury-how" className="label">
              43. Describe how the injury occurred
            </label>
            <textarea
              id="injury-how"
              className="input min-h-20"
              value={ws.injury.howOccurred}
              maxLength={300}
              aria-describedby="injury-how-hint notes-injury"
              onChange={(e) => setInjury({ howOccurred: e.target.value })}
            />
            <p id="injury-how-hint" className="mt-1 text-xs text-muted">
              Circumstances only, for example &ldquo;Fell off ladder while painting house&rdquo;. No
              names, businesses or addresses.
            </p>
          </div>
          <div className="mt-5">
            <RadioRow
              legend="44. If transportation injury, the decedent was"
              name="transport"
              options={TRANSPORT_OPTIONS}
              value={ws.injury.transport}
              onChange={(v) => setInjury({ transport: v })}
            />
          </div>
          {ws.injury.transport === "other" && (
            <div className="mt-4">
              <label htmlFor="transport-other" className="label">
                Other (specify)
              </label>
              <input
                id="transport-other"
                className="input"
                value={ws.injury.transportOther}
                maxLength={60}
                onChange={(e) => setInjury({ transportOther: e.target.value })}
              />
            </div>
          )}
        </Annotated>
      </SectionCard>
    </div>
  );
}
