import { emptyWorksheet, type Worksheet } from "@/lib/worksheet/types";

/**
 * Before/after gallery. Every case is synthetic: invented to illustrate one NCHS principle, not
 * taken from any real certificate. The "after" versions show one acceptable way to write the
 * statement; the certifier's own opinion decides the actual cause.
 */

type LinePatch = Partial<Record<"a" | "b" | "c" | "d", readonly [string, string]>>;

interface Patch extends Partial<Omit<Worksheet, "partI" | "injury">> {
  lines?: LinePatch;
  injury?: Partial<Worksheet["injury"]>;
}

export function makeWorksheet(patch: Patch): Worksheet {
  const ws = emptyWorksheet();
  const { lines, injury, ...rest } = patch;
  for (const [key, value] of Object.entries(lines ?? {}) as [
    keyof LinePatch,
    readonly [string, string],
  ][]) {
    ws.partI[key] = { text: value[0], interval: value[1] };
  }
  return { ...ws, ...rest, injury: { ...ws.injury, ...injury } };
}

export interface ExampleCase {
  id: string;
  title: string;
  /** One-line synthetic scenario. */
  scenario: string;
  before: Worksheet;
  after: Worksheet;
  /** What changed and why, in plain words. */
  changes: readonly string[];
  /** Rule ids the "before" version is meant to illustrate. */
  illustrates: readonly string[];
}

const natural = {
  manner: "natural",
  meContacted: "no",
  autopsy: "no",
  tobacco: "no",
  sex: "male",
} as const;

export const EXAMPLES: readonly ExampleCase[] = [
  {
    id: "cardiac-arrest",
    title: "“Cardiac arrest” as the only cause",
    scenario:
      "Synthetic: a man in his late 60s with known coronary disease collapses at home and cannot be resuscitated; his physician certifies.",
    before: makeWorksheet({
      ...natural,
      ageYears: 68,
      lines: { a: ["Cardiac arrest", "Minutes"] },
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 68,
      tobacco: "probably",
      lines: {
        a: ["Acute myocardial infarction", "2 hours"],
        b: ["Coronary artery thrombosis", "2 hours"],
        c: ["Atherosclerotic coronary artery disease", "Approximately 7 years"],
      },
      partII: "Hypertension",
    }),
    changes: [
      "The terminal event is replaced by the disease process that caused it.",
      "The chain ends in a specific underlying cause on the lowest line used.",
      "Each line has an approximate interval, longest at the bottom.",
    ],
    illustrates: ["CC-MECHANISM-UNDERLYING"],
  },
  {
    id: "old-age",
    title: "“Old age” in an older decedent",
    scenario:
      "Synthetic: a woman in her late 80s with long-standing Alzheimer disease, dysphagia and a final aspiration pneumonia in a nursing home.",
    before: makeWorksheet({
      ...natural,
      sex: "female",
      ageYears: 88,
      pregnancy: "not_pregnant_past_year",
      lines: { a: ["Old age", "Years"] },
    }),
    after: makeWorksheet({
      ...natural,
      sex: "female",
      ageYears: 88,
      pregnancy: "not_pregnant_past_year",
      lines: {
        a: ["Aspiration pneumonia", "3 days"],
        b: ["Oropharyngeal dysphagia", "6 months"],
        c: ["Alzheimer disease", "8 years"],
      },
      partII: "Hypertension",
    }),
    changes: [
      "“Old age” is replaced by the single sequence that best explains the death.",
      "Other relevant conditions go to Part II.",
      "Age is already recorded elsewhere on the certificate.",
    ],
    illustrates: ["CC-OLD-AGE"],
  },
  {
    id: "sepsis",
    title: "Sepsis with no source",
    scenario:
      "Synthetic: a man in his 70s admitted with fever and hypotension; imaging shows an obstructing ureteral stone and urine grows Escherichia coli.",
    before: makeWorksheet({
      ...natural,
      ageYears: 74,
      lines: { a: ["Sepsis", "4 days"] },
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 74,
      lines: {
        a: ["Septic shock", "1 day"],
        b: ["Escherichia coli pyelonephritis", "4 days"],
        c: ["Obstructing ureteral calculus", "2 weeks"],
      },
    }),
    changes: [
      "Sepsis is no longer the underlying cause; the infection and what caused it are shown below it.",
      "The organism is named because it was known.",
    ],
    illustrates: ["CC-NONSPECIFIC-UNDERLYING", "CC-ORGANISM"],
  },
  {
    id: "cancer",
    title: "“Metastatic cancer” without a primary site",
    scenario:
      "Synthetic: a woman in her 60s with colon adenocarcinoma found two years earlier, now with liver metastases and liver failure.",
    before: makeWorksheet({
      ...natural,
      sex: "female",
      ageYears: 63,
      pregnancy: "not_pregnant_past_year",
      lines: { a: ["Metastatic cancer", "2 years"] },
    }),
    after: makeWorksheet({
      ...natural,
      sex: "female",
      ageYears: 63,
      pregnancy: "not_pregnant_past_year",
      lines: {
        a: ["Hepatic failure", "10 days"],
        b: ["Adenocarcinoma of sigmoid colon metastatic to liver", "2 years"],
      },
    }),
    changes: [
      "The primary site, the cell type and the site of spread are named.",
      "The organ failure sits above the cancer that caused it.",
    ],
    illustrates: ["CC-NEOPLASM-DETAIL"],
  },
  {
    id: "fall",
    title: "Hip fracture after a fall, certified as natural",
    scenario:
      "Synthetic: a woman in her 80s trips at home, fractures her hip, and dies of a pulmonary embolism nine days after surgery.",
    before: makeWorksheet({
      ...natural,
      sex: "female",
      ageYears: 84,
      pregnancy: "not_pregnant_past_year",
      lines: {
        a: ["Pulmonary embolism", "1 hour"],
        b: ["Hip fracture", "10 days"],
      },
      partII: "Osteoporosis",
    }),
    after: makeWorksheet({
      ...natural,
      sex: "female",
      ageYears: 84,
      pregnancy: "not_pregnant_past_year",
      manner: "accident",
      meContacted: "yes",
      lines: {
        a: ["Pulmonary embolism", "1 hour"],
        b: ["Deep vein thrombosis of left femoral vein", "8 days"],
        c: ["Fracture of left femoral neck", "10 days"],
        d: ["Fall from standing height", "10 days"],
      },
      partII: "Osteoporosis",
      injury: {
        place: "Decedent's home",
        atWork: "no",
        howOccurred: "Tripped and fell on a kitchen floor",
      },
    }),
    changes: [
      "The fall, the event that started the chain, is on the lowest line.",
      "An injury death is not “Natural”: the medical examiner or coroner is notified and the manner reflects the circumstances.",
      "The injury items describe where and how it happened, without names or addresses in this tool.",
    ],
    illustrates: ["CC-ME-REFERRAL"],
  },
  {
    id: "abbreviations",
    title: "Abbreviations",
    scenario:
      "Synthetic: a man in his 70s with long-standing coronary disease, ischemic cardiomyopathy and type 2 diabetes dies of decompensated heart failure.",
    before: makeWorksheet({
      ...natural,
      ageYears: 77,
      lines: {
        a: ["CHF", "2 days"],
        b: ["CAD", "10 years"],
      },
      partII: "DM, COPD",
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 77,
      tobacco: "probably",
      lines: {
        a: ["Congestive heart failure", "2 days"],
        b: ["Ischemic cardiomyopathy", "3 years"],
        c: ["Atherosclerotic coronary artery disease", "10 years"],
      },
      partII: "Type 2 diabetes mellitus, chronic obstructive pulmonary disease",
    }),
    changes: [
      "Every abbreviation is written out; “DM” also gains its type.",
      "Tobacco use is reconsidered in light of the lung disease (the certifier's judgement).",
    ],
    illustrates: ["CC-ABBREVIATION"],
  },
  {
    id: "stroke",
    title: "Stroke without type or cause",
    scenario:
      "Synthetic: a man in his 70s with atrial fibrillation and hypertensive heart disease has an embolic left middle cerebral artery infarction.",
    before: makeWorksheet({
      ...natural,
      ageYears: 79,
      lines: { a: ["Stroke", "3 days"] },
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 79,
      lines: {
        a: ["Cerebral infarction of left middle cerebral artery territory", "3 days"],
        b: ["Embolism of left middle cerebral artery", "3 days"],
        c: ["Atrial fibrillation", "4 years"],
        d: ["Hypertensive heart disease", "10 years"],
      },
    }),
    changes: [
      "The stroke is typed as an infarction.",
      "Atrial fibrillation is not left as the underlying cause; its cause is given below it.",
    ],
    illustrates: ["CC-STROKE-TYPE"],
  },
  {
    id: "overdose",
    title: "“Polysubstance overdose” certified as natural",
    scenario:
      "Synthetic: a man in his 30s found unresponsive at home; toxicology shows fentanyl and methamphetamine. The medical examiner accepts the case.",
    before: makeWorksheet({
      ...natural,
      ageYears: 34,
      tobacco: "unknown",
      lines: { a: ["Polysubstance overdose", "Unknown"] },
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 34,
      tobacco: "unknown",
      manner: "accident",
      meContacted: "yes",
      autopsy: "yes",
      autopsyAvailable: "yes",
      lines: { a: ["Combined fentanyl and methamphetamine toxicity", "Unknown"] },
      injury: {
        place: "Decedent's home",
        atWork: "no",
        howOccurred: "Used fentanyl and methamphetamine",
      },
    }),
    changes: [
      "Each substance is named instead of “polysubstance”.",
      "A drug death is referred to and usually certified by the medical examiner or coroner, and its manner is not “Natural”.",
    ],
    illustrates: ["CC-DRUG-SPECIFIC", "CC-EXTERNAL-NATURAL"],
  },
  {
    id: "renal-failure",
    title: "Renal failure with no cause",
    scenario:
      "Synthetic: a man in his 60s with type 2 diabetes for 15 years develops a hyperosmolar hyperglycemic state and acute renal failure.",
    before: makeWorksheet({
      ...natural,
      ageYears: 66,
      lines: { a: ["Renal failure", "5 days"] },
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 66,
      lines: {
        a: ["Acute renal failure", "5 days"],
        b: ["Hyperosmolar hyperglycemic state", "8 days"],
        c: ["Type 2 diabetes mellitus", "15 years"],
      },
    }),
    changes: ["The organ failure is followed by the conditions that caused it."],
    illustrates: ["CC-ORGAN-FAILURE"],
  },
  {
    id: "prematurity",
    title: "“Prematurity” in an infant",
    scenario:
      "Synthetic: a boy born at 28 weeks after placental abruption dies of respiratory distress at two days old.",
    before: makeWorksheet({
      ...natural,
      ageYears: 0,
      tobacco: "no",
      lines: { a: ["Prematurity", "2 days"] },
    }),
    after: makeWorksheet({
      ...natural,
      ageYears: 0,
      tobacco: "no",
      lines: {
        a: ["Hyaline membrane disease", "2 days"],
        b: ["Prematurity at 28 weeks gestation", "2 days"],
        c: ["Maternal placental abruption", "2 days"],
      },
    }),
    changes: [
      "The cause of prematurity, a maternal condition, is reported on the infant's certificate.",
    ],
    illustrates: ["CC-PREMATURITY"],
  },
];

/** The "Try an example" button loads one of these "before" worksheets. */
export function exampleById(id: string): ExampleCase | undefined {
  return EXAMPLES.find((e) => e.id === id);
}
