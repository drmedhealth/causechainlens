import { getRule, type Severity } from "@/data/rules";
import {
  ABBREVIATIONS,
  ACCEPTED_QUALIFIERS,
  ALLOWED_CAPITALS,
  BROAD_DRUG_TERMS,
  CARE_COMPLICATION_TERMS,
  DEMENTIA_TYPE_WORDS,
  DEMENTIA_WORDS,
  DIABETES_TYPE_WORDS,
  DIABETES_WORDS,
  EXTERNAL_CAUSE_TERMS,
  HEME_TYPE_WORDS,
  INFECTION_WORDS,
  ME_REFERRAL_TERMS,
  MECHANISM_TERMS,
  NEOPLASM_SITE_WORDS,
  NEOPLASM_WORDS,
  NONSPECIFIC_TERMS,
  OLD_AGE_TERMS,
  ORGAN_FAILURE_TERMS,
  ORGANISM_WORDS,
  PREGNANCY_WORDS,
  STROKE_TYPE_WORDS,
  STROKE_WORDS,
  TOBACCO_RELATED_TERMS,
  TRANSPORT_WORDS,
  UNKNOWN_ETIOLOGY_PATTERN,
  type Abbreviation,
} from "@/data/terms";
import { LINE_KEYS, type LineKey, type Worksheet } from "@/lib/worksheet/types";

import { hasDash, parseInterval, startsLater } from "./interval";
import { conditionKey, findTerms, normalize, quoteList, termsOf } from "./match";

/** Where on the certificate a finding applies. */
export type Target =
  | LineKey
  | "partI"
  | "partII"
  | "item31"
  | "item33"
  | "item34"
  | "item35"
  | "item36"
  | "item37"
  | "injury";

export const TARGET_LABELS: Readonly<Record<Target, string>> = {
  a: "Part I, line a",
  b: "Part I, line b",
  c: "Part I, line c",
  d: "Part I, line d",
  partI: "Part I",
  partII: "Part II",
  item31: "Item 31 (medical examiner or coroner contacted)",
  item33: "Item 33 (autopsy)",
  item34: "Item 34 (autopsy findings available)",
  item35: "Item 35 (tobacco)",
  item36: "Item 36 (pregnancy status)",
  item37: "Item 37 (manner of death)",
  injury: "Items 40 to 44 (injury)",
};

const TARGET_ORDER: readonly Target[] = [
  "partI",
  "a",
  "b",
  "c",
  "d",
  "partII",
  "item37",
  "item31",
  "injury",
  "item33",
  "item34",
  "item35",
  "item36",
];

export interface Finding {
  /** Stable key for React lists. */
  key: string;
  ruleId: string;
  severity: Severity;
  target: Target;
  /** Specific to this worksheet. */
  message: string;
  /** Terms from the worksheet that triggered it. */
  matched: readonly string[];
}

export interface PracticeNote {
  key: string;
  practiceId: "OK-QUALIFIER" | "OK-UNKNOWN-ETIOLOGY";
  target: Target;
  matched: string;
}

export interface UnderlyingCause {
  line: LineKey;
  text: string;
  interval: string;
}

export interface Evaluation {
  findings: Finding[];
  notes: PracticeNote[];
  usedLines: LineKey[];
  underlying: UnderlyingCause | null;
  counts: Record<Severity, number>;
  /** True when nothing at all has been entered yet. */
  empty: boolean;
}

const SEVERITY_RANK: Readonly<Record<Severity, number>> = { error: 0, warning: 1, suggestion: 2 };

/** Phrases with "injury" that name a natural process, not an external cause. */
const NATURAL_INJURY =
  /\b(acute kidney|kidney|renal|lung|pulmonary|liver|hepatic|myocardial|anoxic brain|hypoxic brain|hypoxic-ischemic brain|hypoxic ischemic brain|ischemic brain|anoxic|hypoxic|reperfusion|pressure|drug-induced liver|radiation) injur(y|ies)\b/gi;

const MULTI_CONDITION = /\s(and|&|plus|\+)\s|;|\s\/\s|\w\/\w/i;
/** Compound names that contain "and" but are one condition. */
const COMPOUND_AND =
  /\b(head and neck|hypertensive and atherosclerotic|atherosclerotic and hypertensive|hand,? foot and mouth|ear,? nose and throat)\b/i;
const DRUG_COMBINATION = /\b(toxicity|intoxication|poisoning|overdose)\b/i;
const INLINE_DUE_TO =
  /\b(due to|secondary to|caused by|as a consequence of|as a result of|resulting from)\b/i;
const INLINE_DUE_TO_SPLIT =
  /\b(?:due to|secondary to|caused by|as a consequence of|as a result of|resulting from)\b/i;

/** The last condition of an entry: for "A due to B", the part that is the deepest cause. */
function causeSegment(text: string): string {
  return text.split(INLINE_DUE_TO_SPLIT).at(-1) ?? text;
}
const ICD_CODE = /(?<![Vv]itamin\s)\b[A-Z]\d{2}(?:\.[0-9A-Z]{1,4})?\b/;
const NUMBERED = /^\s*(\d{1,2}|[ivx]{1,4})[.)]\s+/i;
const PARENTHESES = /[()[\]{}]/;
const UNKNOWN_ONLY = /^(unknown|undetermined|unknown cause|cause unknown|cause undetermined)\.?$/i;
const MULTISYSTEM = /\bmulti(ple)?[\s-]?(system|organ)[\s-]?(organ[\s-]?)?(failure|dysfunction)\b/i;
const PREMATURITY = /\b(prematurity|premature birth|preterm birth)\b/i;
const SIDS = /\b(sudden infant death syndrome|SIDS)\b/;
const METASTATIC_TO = /\bmetasta\w*\b[^.;]*\bto\b/i;
const PRIMARY_STATED = /\bprimary\b|\bof (the )?[a-z]+/i;
const ROMAN = /^(I|II|III|IV|V|VI|VII|VIII|IX|X)$/;

/** Terms on the "needs an etiology" list that are specific once qualified like this. */
const SPECIFIED_FORMS: Readonly<Record<string, RegExp>> = {
  Hepatitis: /\b(hepatitis [a-e]\b|viral hepatitis|alcoholic hepatitis|autoimmune hepatitis)/i,
  Cirrhosis:
    /\b(alcoholic|primary biliary|biliary|cryptogenic|cardiac) cirrhosis|cirrhosis of the liver due/i,
  Cardiomyopathy:
    /\b(alcoholic|ischemic|ischaemic|hypertrophic|amyloid|takotsubo|peripartum|hypertensive|arrhythmogenic|chemotherapy-induced) cardiomyopathy/i,
  Anemia: /\b(sickle cell|aplastic|pernicious|fanconi) an(a)?emia/i,
  // Dementia and stroke get their own "state the type" rules, so the generic one stays quiet.
  "Dementia (when not otherwise specified)": /[\s\S]/,
  "Cerebrovascular accident": /[\s\S]/,
  Pneumonia: ORGANISM_WORDS,
};

function emptyCounts(): Record<Severity, number> {
  return { error: 0, warning: 0, suggestion: 0 };
}

function stripNaturalInjury(text: string): string {
  return normalize(text).replace(NATURAL_INJURY, " ");
}

function isAllCaps(text: string): boolean {
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (letters.length < 6) return false;
  const upper = letters.replace(/[^A-Z]/g, "").length;
  return upper / letters.length > 0.8 && /\s/.test(text.trim());
}

const ABBR_BY_TOKEN: ReadonlyMap<string, Abbreviation> = new Map(
  ABBREVIATIONS.map((a) => [a.abbr, a]),
);

export interface AbbreviationHit {
  token: string;
  known: Abbreviation | null;
}

/** Abbreviations in one entry. Exported for tests. */
export function findAbbreviations(text: string): AbbreviationHit[] {
  const caps = isAllCaps(text);
  const hits: AbbreviationHit[] = [];
  const seen = new Set<string>();
  for (const match of text.matchAll(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*/g)) {
    const token = match[0];
    if (seen.has(token) || ALLOWED_CAPITALS.includes(token)) continue;
    const known = ABBR_BY_TOKEN.get(token);
    if (known) {
      if (caps && known.word) continue;
      seen.add(token);
      hits.push({ token, known });
      continue;
    }
    if (!caps && /^[A-Z]{2,6}$/.test(token) && !ROMAN.test(token)) {
      seen.add(token);
      hits.push({ token, known: null });
    }
  }
  return hits;
}

interface Ctx {
  ws: Worksheet;
  findings: Finding[];
  notes: PracticeNote[];
}

function add(
  ctx: Ctx,
  ruleId: string,
  target: Target,
  message: string,
  matched: readonly string[] = [],
  severity?: Severity,
) {
  const rule = getRule(ruleId);
  const key = `${ruleId}:${target}:${matched.join("|")}`;
  if (ctx.findings.some((f) => f.key === key)) return;
  ctx.findings.push({
    key,
    ruleId,
    severity: severity ?? rule.severity,
    target,
    message,
    matched,
  });
}

function lineLabel(line: LineKey): string {
  return `line ${line}`;
}

// ------------------------------------------------------------------ Part I and Part II

function checkStructure(ctx: Ctx, used: LineKey[]) {
  const { partI } = ctx.ws;
  if (used.length === 0) {
    add(ctx, "CC-LINE-A-EMPTY", "a", "Part I is empty. Line a must always have an entry.");
    return;
  }
  if (!partI.a.text.trim()) {
    add(
      ctx,
      "CC-LINE-A-EMPTY",
      "a",
      "Line a is blank but lower lines are filled. The immediate cause belongs on line a.",
    );
  }
  const lowestIndex = LINE_KEYS.indexOf(used.at(-1) ?? "a");
  for (let i = 1; i < lowestIndex; i++) {
    const key = LINE_KEYS[i];
    if (key && !partI[key].text.trim()) {
      add(ctx, "CC-LINE-GAP", key, `Line ${key} is blank between filled lines.`);
    }
  }

  const seen = new Map<string, LineKey>();
  for (const line of used) {
    const { text, interval } = partI[line];
    const key = conditionKey(text);
    const earlier = seen.get(key);
    if (earlier) {
      add(
        ctx,
        "CC-DUPLICATE-LINE",
        line,
        `“${text.trim()}” on ${lineLabel(line)} repeats ${lineLabel(earlier)}.`,
        [text.trim()],
      );
    } else if (key) seen.set(key, line);

    if (!interval.trim()) {
      add(ctx, "CC-INTERVAL-MISSING", line, `No interval given for ${lineLabel(line)}.`);
    } else if (hasDash(interval)) {
      add(ctx, "CC-INTERVAL-DASH", line, `The interval “${interval.trim()}” contains a dash.`, [
        interval.trim(),
      ]);
    }
    if (UNKNOWN_ONLY.test(text.trim())) {
      add(ctx, "CC-UNKNOWN", line, `${capitalise(lineLabel(line))} says the cause is unknown.`);
    }
  }

  // Interval order: a lower line should not have begun after the line above it.
  for (let i = 1; i < used.length; i++) {
    const upperKey = used[i - 1];
    const lowerKey = used[i];
    if (!upperKey || !lowerKey) continue;
    const upper = partI[upperKey];
    const lower = partI[lowerKey];
    if (startsLater(parseInterval(lower.interval), parseInterval(upper.interval))) {
      add(
        ctx,
        "CC-INTERVAL-ORDER",
        lowerKey,
        `${capitalise(lineLabel(lowerKey))} (“${lower.interval.trim()}”) began more recently than ${lineLabel(upperKey)} (“${upper.interval.trim()}”), yet it is listed as its cause.`,
        [lower.interval.trim(), upper.interval.trim()],
      );
    }
  }
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function checkFormatting(ctx: Ctx, target: LineKey | "partII", text: string, roomBelow: boolean) {
  const where = target === "partII" ? "Part II" : lineLabel(target);
  if (PARENTHESES.test(text)) {
    add(ctx, "CC-PARENTHETICAL", target, `${capitalise(where)} contains brackets.`);
  }
  const code = ICD_CODE.exec(text);
  if (code) {
    add(ctx, "CC-ICD-CODE", target, `“${code[0]}” on ${where} looks like an ICD code.`, [code[0]]);
  }
  if (NUMBERED.test(text)) {
    add(ctx, "CC-NUMBERED", target, `${capitalise(where)} starts with a number.`);
  }
  for (const hit of findAbbreviations(text)) {
    if (hit.known) {
      add(
        ctx,
        "CC-ABBREVIATION",
        target,
        `“${hit.token}” on ${where} is an abbreviation. Write ${hit.known.expansions.map((e) => `“${e}”`).join(" or ")}.`,
        [hit.token],
      );
    } else {
      add(
        ctx,
        "CC-POSSIBLE-ABBREVIATION",
        target,
        `“${hit.token}” on ${where} may be an abbreviation.`,
        [hit.token],
      );
    }
  }
  if (target === "partII") return;
  if (MULTI_CONDITION.test(text) && !COMPOUND_AND.test(text) && !DRUG_COMBINATION.test(text)) {
    add(
      ctx,
      "CC-MULTIPLE-CONDITIONS",
      target,
      `${capitalise(where)} may hold more than one condition: “${text.trim()}”.`,
      [text.trim()],
    );
  }
  const dueTo = INLINE_DUE_TO.exec(text);
  if (dueTo && roomBelow) {
    add(
      ctx,
      "CC-DUE-TO-ON-LINE",
      target,
      `${capitalise(where)} uses “${dueTo[0]}” while the line below is free.`,
      [dueTo[0]],
    );
  }
}

function checkTerms(ctx: Ctx, used: LineKey[]) {
  const lowest = used.at(-1);
  for (const line of used) {
    const isLowest = line === lowest;
    // On the lowest line only the deepest cause matters ("A due to B" written on one line).
    const text = isLowest ? causeSegment(ctx.ws.partI[line].text) : ctx.ws.partI[line].text;
    const qualifiedUnknown = UNKNOWN_ETIOLOGY_PATTERN.test(text);

    const mechanisms = termsOf(findTerms(text, MECHANISM_TERMS));
    if (mechanisms.length) {
      if (isLowest) {
        add(
          ctx,
          "CC-MECHANISM-UNDERLYING",
          line,
          `${quoteList(mechanisms)} on ${lineLabel(line)} is a terminal event, and it is the lowest line used, so it would stand as the underlying cause.`,
          mechanisms,
        );
      } else {
        add(
          ctx,
          "CC-MECHANISM-WITH-CAUSE",
          line,
          `${quoteList(mechanisms)} on ${lineLabel(line)} is a terminal event. A cause is listed below it.`,
          mechanisms,
        );
      }
    }

    const oldAge = termsOf(findTerms(text, OLD_AGE_TERMS));
    if (oldAge.length) {
      add(
        ctx,
        "CC-OLD-AGE",
        line,
        `${quoteList(oldAge)} on ${lineLabel(line)} is not an acceptable cause of death.`,
        oldAge,
      );
    }

    if (isLowest && !qualifiedUnknown) {
      const organ = termsOf(findTerms(text, ORGAN_FAILURE_TERMS));
      if (organ.length) {
        add(
          ctx,
          "CC-ORGAN-FAILURE",
          line,
          `${quoteList(organ)} is on the lowest line used, so nothing says what caused it.`,
          organ,
        );
      }
      const nonspecific = termsOf(
        findTerms(text, NONSPECIFIC_TERMS).filter((m) => {
          const specified = SPECIFIED_FORMS[m.entry.term];
          return !(specified && specified.test(text));
        }),
      ).map((term) => term.replace(" (when not otherwise specified)", ""));
      if (nonspecific.length) {
        add(
          ctx,
          "CC-NONSPECIFIC-UNDERLYING",
          line,
          `${quoteList(nonspecific)} on ${lineLabel(line)} would be the underlying cause, but NCHS asks for its etiology.`,
          nonspecific,
        );
      }
    }
    if (isLowest && PREMATURITY.test(text) && !qualifiedUnknown) {
      add(
        ctx,
        "CC-PREMATURITY",
        line,
        `Prematurity on ${lineLabel(line)} is not explained by a condition below it.`,
        ["Prematurity"],
      );
    }
  }
}

function checkSpecificity(ctx: Ctx, entries: { target: LineKey | "partII"; text: string }[]) {
  for (const { target, text } of entries) {
    const where = target === "partII" ? "Part II" : lineLabel(target);
    const neoplasm = NEOPLASM_WORDS.exec(text);
    if (neoplasm) {
      const word = neoplasm[0].toLowerCase();
      const heme = /lymphoma|leuk|myeloma/.test(word);
      const metastaticToOnly =
        METASTATIC_TO.test(text) && !PRIMARY_STATED.test(text.replace(/\bto\b.*$/i, ""));
      let problem: string | null = null;
      if (heme && !HEME_TYPE_WORDS.test(text)) {
        problem = `“${neoplasm[0]}” on ${where} does not give the cell type.`;
      } else if (!heme && metastaticToOnly) {
        problem = `${capitalise(where)} names where the cancer spread but not the primary site.`;
      } else if (!heme && !NEOPLASM_SITE_WORDS.test(text)) {
        problem = `“${text.trim()}” on ${where} does not give the primary site.`;
      }
      if (problem) add(ctx, "CC-NEOPLASM-DETAIL", target, problem, [neoplasm[0]]);
    }
    if (STROKE_WORDS.test(text) && !STROKE_TYPE_WORDS.test(text)) {
      add(ctx, "CC-STROKE-TYPE", target, `The stroke on ${where} is not typed.`, ["stroke"]);
    }
    if (DEMENTIA_WORDS.test(text) && !DEMENTIA_TYPE_WORDS.test(text)) {
      add(ctx, "CC-DEMENTIA-TYPE", target, `The dementia on ${where} is not typed.`, ["dementia"]);
    }
    if (DIABETES_WORDS.test(text) && !DIABETES_TYPE_WORDS.test(text)) {
      add(ctx, "CC-DIABETES-TYPE", target, `The diabetes on ${where} is not typed.`, ["diabetes"]);
    }
    const infection = INFECTION_WORDS.exec(text);
    if (
      infection &&
      !ORGANISM_WORDS.test(text) &&
      !/\baspiration\b/i.test(text) &&
      !UNKNOWN_ETIOLOGY_PATTERN.test(text)
    ) {
      add(ctx, "CC-ORGANISM", target, `“${infection[0]}” on ${where} does not name an organism.`, [
        infection[0],
      ]);
    }
    const broad = termsOf(findTerms(text, BROAD_DRUG_TERMS));
    if (broad.length) {
      add(
        ctx,
        "CC-DRUG-SPECIFIC",
        target,
        `${quoteList(broad)} on ${where} does not name the substance.`,
        broad,
      );
    }
    if (SIDS.test(text) || /sudden infant death syndrome/i.test(text)) {
      const age = ctx.ws.ageYears;
      const ageNote =
        age !== null && age >= 1
          ? " The age entered is 1 year or older; SIDS applies under 1 year."
          : "";
      add(
        ctx,
        "CC-SIDS",
        target,
        `Sudden infant death syndrome on ${where} needs a complete investigation by the medical examiner or coroner.${ageNote}`,
        ["sudden infant death syndrome"],
      );
    }
    const qualifiers = findTerms(text, ACCEPTED_QUALIFIERS);
    for (const q of qualifiers) {
      ctx.notes.push({
        key: `OK-QUALIFIER:${target}:${q.matched}`,
        practiceId: "OK-QUALIFIER",
        target,
        matched: q.matched,
      });
    }
    const unknown = UNKNOWN_ETIOLOGY_PATTERN.exec(text);
    if (unknown && !UNKNOWN_ONLY.test(text.trim())) {
      ctx.notes.push({
        key: `OK-UNKNOWN-ETIOLOGY:${target}`,
        practiceId: "OK-UNKNOWN-ETIOLOGY",
        target,
        matched: unknown[0],
      });
    }
  }
}

function checkPartII(ctx: Ctx, used: LineKey[]) {
  const text = ctx.ws.partII;
  if (!text.trim()) return;
  const dueTo = INLINE_DUE_TO.exec(text);
  if (dueTo) {
    add(
      ctx,
      "CC-PART-II-SEQUENCE",
      "partII",
      `Part II uses “${dueTo[0]}”, which describes a sequence.`,
      [dueTo[0]],
    );
  }
  const partIKeys = new Map(used.map((l) => [conditionKey(ctx.ws.partI[l].text), l]));
  for (const item of text.split(/[,;]/)) {
    const line = partIKeys.get(conditionKey(item));
    if (line && conditionKey(item)) {
      add(
        ctx,
        "CC-PART-II-DUPLICATE",
        "partII",
        `“${item.trim()}” is in Part II and on ${lineLabel(line)}.`,
        [item.trim()],
      );
    }
  }
  if (MULTISYSTEM.test(text)) {
    add(
      ctx,
      "CC-MULTISYSTEM-PART-II",
      "partII",
      "Part II mentions multiple organ or system failure without naming the systems.",
      ["multiple system failure"],
    );
  }
  const oldAge = termsOf(findTerms(text, OLD_AGE_TERMS));
  if (oldAge.length) {
    add(
      ctx,
      "CC-OLD-AGE",
      "partII",
      `${quoteList(oldAge)} in Part II adds no information.`,
      oldAge,
      "warning",
    );
  }
}

// ------------------------------------------------------------------ manner and injury

function checkManner(ctx: Ctx, used: LineKey[], allText: string) {
  const { ws } = ctx;
  const { manner } = ws;
  if (!manner) {
    add(ctx, "CC-MANNER-MISSING", "item37", "Manner of death is not selected.");
  }
  const external = termsOf(findTerms(stripNaturalInjury(allText), EXTERNAL_CAUSE_TERMS));
  let externalNatural = false;
  if (manner === "natural" && external.length) {
    externalNatural = true;
    add(
      ctx,
      "CC-EXTERNAL-NATURAL",
      "item37",
      `The cause of death mentions ${quoteList(external)}, but the manner is “Natural”.`,
      external,
    );
  }

  const referralAllowed = (manner === "natural" || manner === "") && ws.meContacted !== "yes";
  if (referralAllowed && !externalNatural) {
    const referral = findTerms(stripNaturalInjury(allText), ME_REFERRAL_TERMS);
    const refer = termsOf(referral.filter((m) => m.entry.tier === "refer"));
    const check = termsOf(referral.filter((m) => m.entry.tier === "check"));
    if (refer.length) {
      add(
        ctx,
        "CC-ME-REFERRAL",
        "item31",
        `${quoteList(refer)} is on the NCHS list of conditions that may follow an injury or poisoning, and item 31 does not show the medical examiner or coroner was contacted.`,
        refer,
      );
    }
    if (check.length) {
      add(
        ctx,
        "CC-ME-REFERRAL-CHECK",
        "item31",
        `${quoteList(check)} can be a late effect of an injury.`,
        check,
      );
    }
  }

  if (["accident", "suicide", "homicide"].includes(manner) && ws.meContacted === "no") {
    add(
      ctx,
      "CC-ME-NOT-CONTACTED",
      "item31",
      `The manner is “${capitalise(manner)}” but item 31 says the medical examiner or coroner was not contacted.`,
    );
  }
  if (!ws.meContacted) {
    add(ctx, "CC-ME-ITEM-MISSING", "item31", "Item 31 is not answered.");
  }

  const nonNatural = manner !== "" && manner !== "natural";
  if (nonNatural || external.length) {
    const missing: string[] = [];
    if (!ws.injury.place.trim()) missing.push("place of injury (item 40)");
    if (!ws.injury.atWork && !(ws.ageYears !== null && ws.ageYears < 14)) {
      missing.push("injury at work (item 41)");
    }
    if (!ws.injury.howOccurred.trim()) missing.push("how the injury occurred (item 43)");
    if (missing.length) {
      add(
        ctx,
        "CC-INJURY-ITEMS",
        "injury",
        `${nonNatural ? `The manner is “${labelOfManner(manner)}”` : "The cause mentions an injury or poisoning"}, and these are blank: ${missing.join(", ")}.`,
        missing,
      );
    }
    const transportText = `${allText} ${ws.injury.howOccurred}`;
    const transport = TRANSPORT_WORDS.exec(transportText);
    if (transport && !ws.injury.transport) {
      add(
        ctx,
        "CC-TRANSPORT-ROLE",
        "injury",
        `“${transport[0]}” suggests a transportation injury, but item 44 is blank.`,
        [transport[0]],
      );
    }
  }

  if (["accident", "suicide", "homicide"].includes(manner)) {
    const lowest = used.at(-1);
    if (lowest) {
      const lowestText = stripNaturalInjury(ws.partI[lowest].text);
      const injuryHere =
        findTerms(lowestText, EXTERNAL_CAUSE_TERMS).length > 0 ||
        findTerms(lowestText, ME_REFERRAL_TERMS).length > 0;
      if (!injuryHere) {
        add(
          ctx,
          "CC-INJURY-LOWEST-LINE",
          lowest,
          `The manner is “${capitalise(manner)}” but the lowest line (${lowest}) does not describe an injury or poisoning.`,
        );
      }
    }
  }
  if (manner === "pending") {
    add(ctx, "CC-MANNER-PENDING", "item37", "The manner is pending investigation.");
  }
  if (manner === "undetermined") {
    add(ctx, "CC-MANNER-UNDETERMINED", "item37", "The manner is “Could not be determined”.");
  }

  const care = termsOf(findTerms(allText, CARE_COMPLICATION_TERMS));
  const surgery = findTerms(allText, ME_REFERRAL_TERMS).filter((m) => m.entry.term === "Surgery");
  if (care.length || surgery.length) {
    const words = [...care, ...termsOf(surgery)];
    add(
      ctx,
      "CC-CARE-COMPLICATION",
      "partI",
      `${quoteList(words)} suggests a complication of medical or surgical care.`,
      words,
    );
  }
  if (external.length && used.length === 1) {
    add(
      ctx,
      "CC-INJURY-DETAIL",
      "partI",
      "Part I has a single line naming an injury. Consider adding the trauma and the impairment of function it caused.",
      external,
    );
  }
}

function labelOfManner(manner: Worksheet["manner"]): string {
  switch (manner) {
    case "pending":
      return "Pending investigation";
    case "undetermined":
      return "Could not be determined";
    default:
      return capitalise(manner);
  }
}

// ------------------------------------------------------------------ checkbox items

function checkItems(ctx: Ctx, allText: string) {
  const { ws } = ctx;
  if (!ws.autopsy) add(ctx, "CC-AUTOPSY-MISSING", "item33", "Item 33 is not answered.");
  if (ws.autopsy === "yes" && !ws.autopsyAvailable) {
    add(ctx, "CC-AUTOPSY-FINDINGS", "item34", "An autopsy was performed but item 34 is blank.");
  }
  if (ws.autopsy === "no" && ws.autopsyAvailable) {
    add(
      ctx,
      "CC-AUTOPSY-FINDINGS",
      "item34",
      "No autopsy was performed, so item 34 should be left blank.",
    );
  }

  if (!ws.tobacco) add(ctx, "CC-TOBACCO-MISSING", "item35", "Item 35 is not answered.");
  const tobacco = termsOf(findTerms(allText, TOBACCO_RELATED_TERMS));
  if (tobacco.length && (ws.tobacco === "no" || ws.tobacco === "")) {
    add(
      ctx,
      "CC-TOBACCO-CONSIDER",
      "item35",
      `The cause of death includes ${quoteList(tobacco)}; item 35 is ${ws.tobacco === "no" ? "“No”" : "blank"}.`,
      tobacco,
    );
  }

  const age = ws.ageYears;
  const pregnantRecently =
    ws.pregnancy === "pregnant_at_death" ||
    ws.pregnancy === "pregnant_within_42_days" ||
    ws.pregnancy === "pregnant_43_days_to_1_year";
  if (ws.sex === "female" && !ws.pregnancy) {
    const inRange = age !== null && age >= 10 && age <= 44;
    add(
      ctx,
      "CC-PREGNANCY-MISSING",
      "item36",
      inRange
        ? "Item 36 is blank. For decedents aged 10 to 44 NCHS uses this item when coding maternal deaths."
        : "Item 36 is blank for a female decedent.",
    );
  }
  if (ws.sex === "male" && ws.pregnancy) {
    add(ctx, "CC-PREGNANCY-MALE", "item36", "Item 36 is answered for a male decedent.");
  }
  if (ws.sex === "female" && pregnantRecently && age !== null && (age < 10 || age >= 45)) {
    add(
      ctx,
      "CC-PREGNANCY-AGE-VERIFY",
      "item36",
      `Item 36 shows a pregnancy within the past year for a decedent aged ${age >= 90 ? "90 or older" : age}.`,
    );
  }
  if (
    ws.sex === "female" &&
    pregnantRecently &&
    age !== null &&
    age >= 10 &&
    age <= 44 &&
    !PREGNANCY_WORDS.test(allText)
  ) {
    add(
      ctx,
      "CC-PREGNANCY-CAUSE",
      "item36",
      "Item 36 shows a recent pregnancy, but neither Part I nor Part II mentions pregnancy.",
    );
  }
}

// ------------------------------------------------------------------ entry point

export function usedLinesOf(ws: Worksheet): LineKey[] {
  return LINE_KEYS.filter((k) => ws.partI[k].text.trim() !== "");
}

/** The lowest completed line of Part I: the certifier's underlying cause. */
export function underlyingCauseOf(ws: Worksheet): UnderlyingCause | null {
  const line = usedLinesOf(ws).at(-1);
  if (!line) return null;
  return { line, text: ws.partI[line].text.trim(), interval: ws.partI[line].interval.trim() };
}

export function isWorksheetEmpty(ws: Worksheet): boolean {
  const injury = ws.injury;
  return (
    usedLinesOf(ws).length === 0 &&
    LINE_KEYS.every((k) => !ws.partI[k].interval.trim()) &&
    !ws.partII.trim() &&
    !ws.meContacted &&
    !ws.autopsy &&
    !ws.autopsyAvailable &&
    !ws.tobacco &&
    !ws.sex &&
    ws.ageYears === null &&
    !ws.pregnancy &&
    !ws.manner &&
    !injury.place.trim() &&
    !injury.atWork &&
    !injury.howOccurred.trim() &&
    !injury.transport
  );
}

/**
 * Checks a worksheet against the curated NCHS-derived rules. Pure and deterministic: the same
 * worksheet always gives the same findings. It never decides a cause or manner of death; it only
 * reports where the entries depart from the guidance.
 */
export function evaluate(ws: Worksheet): Evaluation {
  const ctx: Ctx = { ws, findings: [], notes: [] };
  const used = usedLinesOf(ws);
  const empty = isWorksheetEmpty(ws);
  const allText = [...used.map((l) => ws.partI[l].text), ws.partII].join(" ; ");

  if (!empty) {
    checkStructure(ctx, used);
    for (const line of used) {
      const index = LINE_KEYS.indexOf(line);
      const below = LINE_KEYS[index + 1];
      const roomBelow = below !== undefined && !ws.partI[below].text.trim();
      checkFormatting(ctx, line, ws.partI[line].text, roomBelow);
    }
    if (ws.partII.trim()) checkFormatting(ctx, "partII", ws.partII, false);
    checkTerms(ctx, used);
    const entries: { target: LineKey | "partII"; text: string }[] = used.map((l) => ({
      target: l,
      text: ws.partI[l].text,
    }));
    if (ws.partII.trim()) entries.push({ target: "partII", text: ws.partII });
    checkSpecificity(ctx, entries);
    checkPartII(ctx, used);
    checkManner(ctx, used, allText);
    checkItems(ctx, allText);
  }

  const findings = ctx.findings.sort(
    (x, y) =>
      SEVERITY_RANK[x.severity] - SEVERITY_RANK[y.severity] ||
      TARGET_ORDER.indexOf(x.target) - TARGET_ORDER.indexOf(y.target),
  );
  const counts = emptyCounts();
  for (const f of findings) counts[f.severity] += 1;
  const uniqueNotes = [...new Map(ctx.notes.map((n) => [n.key, n])).values()];
  return {
    findings,
    notes: uniqueNotes,
    usedLines: used,
    underlying: underlyingCauseOf(ws),
    counts,
    empty,
  };
}
