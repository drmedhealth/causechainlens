import { getRule } from "@/data/rules";
import { RULES_VERIFIED_ON, SOURCES } from "@/data/sources";
import { TARGET_LABELS, type Evaluation } from "@/lib/engine/engine";

import {
  LINE_KEYS,
  MANNER_LABEL,
  PREGNANCY_OPTIONS,
  TOBACCO_OPTIONS,
  TRANSPORT_OPTIONS,
  type Worksheet,
} from "./types";

const BLANK = "(blank)";

function yesNo(v: "" | "yes" | "no"): string {
  return v === "yes" ? "Yes" : v === "no" ? "No" : BLANK;
}

function labelFrom<T extends { value: string; label: string }>(
  options: readonly T[],
  value: string,
): string {
  return options.find((o) => o.value === value)?.label ?? BLANK;
}

/** The certificate section as plain text lines (shared by copy and the AI payload preview). */
export function worksheetLines(ws: Worksheet): string[] {
  const out: string[] = [];
  out.push("ITEM 32. PART I. Chain of events (immediate cause on line a, underlying cause last)");
  for (const key of LINE_KEYS) {
    const line = ws.partI[key];
    const text = line.text.trim() || BLANK;
    const interval = line.interval.trim() || BLANK;
    out.push(`  ${key}. ${text}    [Approximate interval: onset to death: ${interval}]`);
    if (key !== "d") out.push("     Due to (or as a consequence of):");
  }
  out.push(`PART II. Other significant conditions: ${ws.partII.trim() || BLANK}`);
  out.push(`ITEM 31. Medical examiner or coroner contacted? ${yesNo(ws.meContacted)}`);
  out.push(`ITEM 33. Autopsy performed? ${yesNo(ws.autopsy)}`);
  out.push(
    `ITEM 34. Autopsy findings available to complete the cause? ${yesNo(ws.autopsyAvailable)}`,
  );
  out.push(
    `ITEM 35. Did tobacco use contribute to death? ${labelFrom(TOBACCO_OPTIONS, ws.tobacco)}`,
  );
  if (ws.sex === "female") {
    out.push(`ITEM 36. If female, pregnancy status: ${labelFrom(PREGNANCY_OPTIONS, ws.pregnancy)}`);
  }
  out.push(`ITEM 37. Manner of death: ${ws.manner ? MANNER_LABEL[ws.manner] : BLANK}`);
  const injury = ws.injury;
  if (injury.place || injury.atWork || injury.howOccurred || injury.transport) {
    out.push(`ITEM 40. Place of injury: ${injury.place.trim() || BLANK}`);
    out.push(`ITEM 41. Injury at work? ${yesNo(injury.atWork)}`);
    out.push(`ITEM 43. How injury occurred: ${injury.howOccurred.trim() || BLANK}`);
    const role =
      injury.transport === "other"
        ? `Other: ${injury.transportOther.trim() || BLANK}`
        : labelFrom(TRANSPORT_OPTIONS, injury.transport);
    out.push(`ITEM 44. If transportation injury: ${role}`);
  }
  return out;
}

/**
 * "Copy as worksheet text": the entries, the underlying cause line, every finding with its
 * citation, and the verification stamp. Plain text so it pastes into any EHR or EDRS note.
 */
export function worksheetToText(ws: Worksheet, result: Evaluation): string {
  const out: string[] = [];
  out.push("CAUSE-OF-DEATH WORKSHEET (draft for the certifier's review)");
  out.push("Prepared with CauseChainLens. Not an official form. The certifier decides the cause");
  out.push("and manner of death. State forms and rules vary.");
  out.push("");
  out.push(...worksheetLines(ws));
  out.push("");
  if (result.underlying) {
    out.push(
      `Underlying cause as entered (lowest line used, line ${result.underlying.line}): ${result.underlying.text}`,
    );
  } else {
    out.push("Underlying cause as entered: none yet (Part I is empty).");
  }
  out.push("");
  const { error, warning, suggestion } = result.counts;
  out.push(`FINDINGS: ${error} error(s), ${warning} warning(s), ${suggestion} suggestion(s)`);
  if (result.findings.length === 0) out.push("  No findings against the rules checked.");
  result.findings.forEach((f, i) => {
    const rule = getRule(f.ruleId);
    out.push(`${i + 1}. [${f.severity.toUpperCase()}] ${TARGET_LABELS[f.target]}: ${rule.title}`);
    out.push(`   ${f.message}`);
    out.push(`   Suggested fix: ${rule.fix}`);
    out.push(`   Source: ${rule.source}, ${rule.section}. ${rule.url} (rule ${rule.id})`);
  });
  out.push("");
  out.push(
    `Rules data verified on ${RULES_VERIFIED_ON} against NCHS guidance. Confirm against the official source: ${SOURCES.hb2023.url}`,
  );
  out.push("CauseChainLens is not affiliated with or endorsed by CDC or NCHS.");
  return out.join("\n");
}
