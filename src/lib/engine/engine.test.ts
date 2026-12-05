import { describe, expect, it } from "vitest";

import { makeWorksheet } from "@/data/examples";
import { RULES } from "@/data/rules";

import { evaluate, findAbbreviations, underlyingCauseOf } from "./engine";
import { parseInterval, startsLater } from "./interval";

/** A complete, clean natural-death worksheet that individual tests then break. */
const base = {
  manner: "natural",
  meContacted: "no",
  autopsy: "no",
  tobacco: "no",
  sex: "male",
  ageYears: 70,
} as const;

function ws(patch: Parameters<typeof makeWorksheet>[0]) {
  return makeWorksheet({ ...base, ...patch });
}

function ids(patch: Parameters<typeof makeWorksheet>[0]): string[] {
  return evaluate(ws(patch)).findings.map((f) => f.ruleId);
}

function findingsFor(patch: Parameters<typeof makeWorksheet>[0], ruleId: string) {
  return evaluate(ws(patch)).findings.filter((f) => f.ruleId === ruleId);
}

const CLEAN = {
  lines: {
    a: ["Acute myocardial infarction", "2 hours"],
    b: ["Atherosclerotic coronary artery disease", "10 years"],
  },
} as const;

describe("clean worksheet", () => {
  it("has no findings", () => {
    expect(evaluate(ws({ lines: { ...CLEAN.lines } })).findings).toEqual([]);
  });

  it("an empty worksheet reports nothing", () => {
    const result = evaluate(makeWorksheet({}));
    expect(result.empty).toBe(true);
    expect(result.findings).toEqual([]);
    expect(result.underlying).toBeNull();
  });
});

describe("underlying cause", () => {
  it("is the lowest completed line of Part I", () => {
    expect(underlyingCauseOf(ws({ lines: { ...CLEAN.lines } }))).toEqual({
      line: "b",
      text: "Atherosclerotic coronary artery disease",
      interval: "10 years",
    });
  });
});

describe("structure", () => {
  it("flags an empty Part I and a blank line a", () => {
    expect(ids({ partII: "Hypertension" })).toContain("CC-LINE-A-EMPTY");
    expect(ids({ lines: { b: ["Pneumonia", "3 days"] } })).toContain("CC-LINE-A-EMPTY");
  });

  it("flags a skipped line", () => {
    const found = findingsFor(
      { lines: { a: ["Pneumonia", "3 days"], c: ["Lung adenocarcinoma", "1 year"] } },
      "CC-LINE-GAP",
    );
    expect(found.map((f) => f.target)).toEqual(["b"]);
  });

  it("flags blank intervals and dashes", () => {
    expect(ids({ lines: { a: ["Atherosclerotic coronary artery disease", ""] } })).toContain(
      "CC-INTERVAL-MISSING",
    );
    expect(
      ids({ lines: { a: ["Atherosclerotic coronary artery disease", "2-3 years"] } }),
    ).toContain("CC-INTERVAL-DASH");
    expect(
      ids({ lines: { a: ["Atherosclerotic coronary artery disease", "Unknown"] } }),
    ).not.toContain("CC-INTERVAL-MISSING");
  });

  it("flags a cause that began after the condition it supposedly caused", () => {
    const found = findingsFor(
      {
        lines: {
          a: ["Acute myocardial infarction", "5 years"],
          b: ["Atherosclerotic coronary artery disease", "2 days"],
        },
      },
      "CC-INTERVAL-ORDER",
    );
    expect(found).toHaveLength(1);
    expect(found[0]?.target).toBe("b");
  });

  it("flags two conditions on one line but not drug combinations or compound names", () => {
    expect(ids({ lines: { a: ["Pneumonia and urinary tract infection", "3 days"] } })).toContain(
      "CC-MULTIPLE-CONDITIONS",
    );
    expect(
      ids({ lines: { a: ["Combined fentanyl and methamphetamine toxicity", "Unknown"] } }),
    ).not.toContain("CC-MULTIPLE-CONDITIONS");
    expect(
      ids({ lines: { a: ["Squamous cell carcinoma of head and neck", "1 year"] } }),
    ).not.toContain("CC-MULTIPLE-CONDITIONS");
  });

  it("flags 'due to' inside a line only when the next line is free", () => {
    expect(
      ids({
        lines: { a: ["Acute myocardial infarction due to coronary atherosclerosis", "1 day"] },
      }),
    ).toContain("CC-DUE-TO-ON-LINE");
    expect(
      ids({
        lines: {
          a: ["Asphyxia by vomitus", "Minutes"],
          b: ["Cerebellar hemorrhage", "Hours"],
          c: ["Hypertension", "3 years"],
          d: ["Primary aldosteronism due to adrenal adenoma", "3 years"],
        },
      }),
    ).not.toContain("CC-DUE-TO-ON-LINE");
  });

  it("flags brackets, ICD codes and numbering", () => {
    const result = ids({ lines: { a: ["1. Pneumonia (J18.9)", "3 days"] } });
    expect(result).toEqual(
      expect.arrayContaining(["CC-PARENTHETICAL", "CC-ICD-CODE", "CC-NUMBERED"]),
    );
    expect(ids({ lines: { a: ["Vitamin B12 deficiency anemia", "2 years"] } })).not.toContain(
      "CC-ICD-CODE",
    );
  });

  it("flags Part II continuing the sequence and duplicates", () => {
    expect(ids({ lines: { ...CLEAN.lines }, partII: "Renal failure due to diabetes" })).toContain(
      "CC-PART-II-SEQUENCE",
    );
    expect(
      ids({ lines: { ...CLEAN.lines }, partII: "Atherosclerotic coronary artery disease" }),
    ).toContain("CC-PART-II-DUPLICATE");
  });

  it("flags the same condition on two lines", () => {
    expect(ids({ lines: { a: ["Pneumonia", "3 days"], b: ["pneumonia", "3 days"] } })).toContain(
      "CC-DUPLICATE-LINE",
    );
  });

  it("notes an unknown cause as a last resort", () => {
    expect(ids({ lines: { a: ["Unknown", "Unknown"] } })).toContain("CC-UNKNOWN");
  });
});

describe("terms that cannot stand alone", () => {
  it("errors on a terminal event as the underlying cause", () => {
    const found = findingsFor(
      { lines: { a: ["Cardiac arrest", "Minutes"] } },
      "CC-MECHANISM-UNDERLYING",
    );
    expect(found[0]?.severity).toBe("error");
    expect(ids({ lines: { a: ["Cardiorespiratory arrest", "Minutes"] } })).toContain(
      "CC-MECHANISM-UNDERLYING",
    );
  });

  it("only suggests when a terminal event has its cause below", () => {
    const result = ids({
      lines: { a: ["Ventricular fibrillation", "Minutes"], b: CLEAN.lines.b },
    });
    expect(result).toContain("CC-MECHANISM-WITH-CAUSE");
    expect(result).not.toContain("CC-MECHANISM-UNDERLYING");
  });

  it("accepts a terminal event whose cause is written on the same lowest line", () => {
    expect(
      ids({
        lines: {
          a: ["Hypotension", "1 hour"],
          b: ["Cardiac arrest", "1 hour"],
          c: ["Acute myocardial infarction", "1 day"],
          d: ["Cardiogenic shock due to atherosclerotic coronary artery disease", "10 years"],
        },
      }),
    ).not.toContain("CC-MECHANISM-UNDERLYING");
  });

  it("errors on old age in Part I and warns in Part II", () => {
    expect(findingsFor({ lines: { a: ["Senescence", "Years"] } }, "CC-OLD-AGE")[0]?.severity).toBe(
      "error",
    );
    expect(
      findingsFor({ lines: { ...CLEAN.lines }, partII: "Advanced age" }, "CC-OLD-AGE")[0]?.severity,
    ).toBe("warning");
  });

  it("warns on organ failure with no cause below", () => {
    expect(ids({ lines: { a: ["Congestive heart failure", "2 days"] } })).toContain(
      "CC-ORGAN-FAILURE",
    );
    expect(
      ids({
        lines: { a: ["Renal failure", "5 days"], b: ["Type 2 diabetes mellitus", "15 years"] },
      }),
    ).not.toContain("CC-ORGAN-FAILURE");
  });

  it("warns on a nonspecific process as the underlying cause unless etiology is stated unknown", () => {
    expect(ids({ lines: { a: ["Sepsis", "3 days"] } })).toContain("CC-NONSPECIFIC-UNDERLYING");
    expect(ids({ lines: { a: ["Cirrhosis", "5 years"] } })).toContain("CC-NONSPECIFIC-UNDERLYING");
    expect(ids({ lines: { a: ["Alcoholic cirrhosis", "5 years"] } })).not.toContain(
      "CC-NONSPECIFIC-UNDERLYING",
    );
    expect(ids({ lines: { a: ["Cirrhosis of unknown etiology", "5 years"] } })).not.toContain(
      "CC-NONSPECIFIC-UNDERLYING",
    );
    expect(
      ids({ lines: { a: ["Sepsis", "3 days"], b: ["Escherichia coli pyelonephritis", "5 days"] } }),
    ).not.toContain("CC-NONSPECIFIC-UNDERLYING");
  });

  it("flags known abbreviations and possible ones", () => {
    const found = findingsFor(
      { lines: { a: ["CHF", "2 days"], b: ["CAD", "10 years"] } },
      "CC-ABBREVIATION",
    );
    expect(found.flatMap((f) => f.matched)).toEqual(["CHF", "CAD"]);
    expect(ids({ lines: { a: ["XYZQ disease", "1 year"] } })).toContain("CC-POSSIBLE-ABBREVIATION");
    expect(findAbbreviations("COVID-19 pneumonia")).toEqual([]);
  });

  it("does not treat words in an all-capitals entry as abbreviations, except real ones", () => {
    expect(findAbbreviations("ATHEROSCLEROTIC CORONARY ARTERY DISEASE")).toEqual([]);
    expect(findAbbreviations("PNEUMONIA DUE TO AIDS").map((h) => h.token)).toEqual([]);
    expect(findAbbreviations("ACUTE MI").map((h) => h.token)).toEqual(["MI"]);
  });
});

describe("specificity", () => {
  it("asks for the primary site of a cancer", () => {
    expect(ids({ lines: { a: ["Metastatic cancer", "2 years"] } })).toContain("CC-NEOPLASM-DETAIL");
    expect(ids({ lines: { a: ["Metastatic carcinoma to liver", "2 years"] } })).toContain(
      "CC-NEOPLASM-DETAIL",
    );
    expect(ids({ lines: { a: ["Leukemia", "2 years"] } })).toContain("CC-NEOPLASM-DETAIL");
    expect(
      ids({ lines: { a: ["Squamous cell carcinoma of left upper lobe of lung", "2 years"] } }),
    ).not.toContain("CC-NEOPLASM-DETAIL");
    expect(ids({ lines: { a: ["Acute myeloid leukemia", "2 years"] } })).not.toContain(
      "CC-NEOPLASM-DETAIL",
    );
    expect(
      ids({ lines: { a: ["Metastatic adenocarcinoma, primary site unknown", "1 year"] } }),
    ).not.toContain("CC-NEOPLASM-DETAIL");
  });

  it("asks for stroke, dementia and diabetes type", () => {
    expect(ids({ lines: { a: ["Stroke", "3 days"] } })).toContain("CC-STROKE-TYPE");
    expect(ids({ lines: { a: ["Hemorrhagic stroke", "3 days"] } })).not.toContain("CC-STROKE-TYPE");
    expect(ids({ lines: { a: ["Heat stroke", "1 day"] } })).not.toContain("CC-STROKE-TYPE");
    expect(ids({ lines: { a: ["Dementia", "8 years"] } })).toContain("CC-DEMENTIA-TYPE");
    expect(ids({ lines: { a: ["Probable Lewy body dementia", "8 years"] } })).not.toContain(
      "CC-DEMENTIA-TYPE",
    );
    expect(ids({ lines: { ...CLEAN.lines }, partII: "Diabetes mellitus" })).toContain(
      "CC-DIABETES-TYPE",
    );
    expect(ids({ lines: { ...CLEAN.lines }, partII: "Diabetes insipidus" })).not.toContain(
      "CC-DIABETES-TYPE",
    );
  });

  it("suggests naming the organism", () => {
    expect(ids({ lines: { a: ["Pneumonia", "3 days"], b: CLEAN.lines.b } })).toContain(
      "CC-ORGANISM",
    );
    expect(
      ids({ lines: { a: ["Streptococcus pneumoniae pneumonia", "3 days"], b: CLEAN.lines.b } }),
    ).not.toContain("CC-ORGANISM");
    expect(
      ids({ lines: { a: ["Aspiration pneumonia", "3 days"], b: CLEAN.lines.b } }),
    ).not.toContain("CC-ORGANISM");
  });

  it("asks for named drugs", () => {
    expect(ids({ lines: { a: ["Polysubstance toxicity", "Unknown"] } })).toContain(
      "CC-DRUG-SPECIFIC",
    );
  });

  it("flags prematurity without its cause and SIDS", () => {
    expect(ids({ ageYears: 0, lines: { a: ["Prematurity", "2 days"] } })).toContain(
      "CC-PREMATURITY",
    );
    const sids = findingsFor(
      { ageYears: 2, lines: { a: ["Sudden infant death syndrome", "Unknown"] } },
      "CC-SIDS",
    );
    expect(sids[0]?.message).toMatch(/under 1 year/);
  });

  it("suggests naming systems for multiple organ failure in Part II", () => {
    expect(ids({ lines: { ...CLEAN.lines }, partII: "Multiple organ failure" })).toContain(
      "CC-MULTISYSTEM-PART-II",
    );
  });

  it("notes complications of care", () => {
    expect(
      ids({
        lines: {
          a: ["Postoperative hemorrhage", "1 day"],
          b: ["Colectomy for adenocarcinoma of colon", "2 days"],
        },
      }),
    ).toContain("CC-CARE-COMPLICATION");
  });

  it("records accepted qualifiers as notes, not findings", () => {
    const result = evaluate(
      ws({ lines: { a: ["Probable pulmonary embolism", "1 hour"], b: CLEAN.lines.b } }),
    );
    expect(result.notes.map((n) => n.practiceId)).toContain("OK-QUALIFIER");
  });
});

describe("manner and referral", () => {
  it("errors when manner is missing", () => {
    expect(ids({ manner: "", lines: { ...CLEAN.lines } })).toContain("CC-MANNER-MISSING");
  });

  it("errors on injury wording with manner Natural", () => {
    const found = findingsFor(
      { lines: { a: ["Subdural hematoma", "2 days"], b: ["Fall down stairs", "2 days"] } },
      "CC-EXTERNAL-NATURAL",
    );
    expect(found[0]?.severity).toBe("error");
    expect(found[0]?.matched).toContain("Fall");
  });

  it("does not treat acute kidney injury or anoxic brain injury as external", () => {
    expect(
      ids({
        lines: {
          a: ["Acute kidney injury", "3 days"],
          b: ["Septic shock", "4 days"],
          c: ["Escherichia coli pyelonephritis", "5 days"],
        },
      }),
    ).not.toContain("CC-EXTERNAL-NATURAL");
    expect(
      ids({ lines: { a: ["Anoxic brain injury", "3 days"], b: CLEAN.lines.b } }),
    ).not.toContain("CC-EXTERNAL-NATURAL");
  });

  it("warns on referral conditions until the ME/coroner is contacted", () => {
    const patch = {
      lines: { a: ["Pneumonia", "3 days"], b: ["Hip fracture", "2 weeks"] },
    } as const;
    expect(ids(patch)).toContain("CC-ME-REFERRAL");
    expect(ids({ ...patch, meContacted: "yes" })).not.toContain("CC-ME-REFERRAL");
    expect(
      ids({ lines: { a: ["Sepsis", "3 days"], b: ["Escherichia coli pyelonephritis", "5 days"] } }),
    ).toContain("CC-ME-REFERRAL-CHECK");
  });

  it("errors when an accident was not referred", () => {
    expect(
      ids({
        manner: "accident",
        meContacted: "no",
        lines: { a: ["Blunt force injuries of head", "Minutes"] },
      }),
    ).toContain("CC-ME-NOT-CONTACTED");
    expect(ids({ meContacted: "", lines: { ...CLEAN.lines } })).toContain("CC-ME-ITEM-MISSING");
  });

  it("requires injury items and the transport role", () => {
    const patch = {
      manner: "accident",
      meContacted: "yes",
      lines: {
        a: ["Multiple blunt force injuries", "Minutes"],
        b: ["Motor vehicle collision", "Minutes"],
      },
    } as const;
    const result = ids(patch);
    expect(result).toEqual(expect.arrayContaining(["CC-INJURY-ITEMS", "CC-TRANSPORT-ROLE"]));
    expect(
      ids({
        ...patch,
        injury: {
          place: "Highway",
          atWork: "no",
          howOccurred: "Car left the roadway",
          transport: "driver",
        },
      }),
    ).not.toEqual(expect.arrayContaining(["CC-INJURY-ITEMS"]));
  });

  it("suggests the injury belongs on the lowest line", () => {
    expect(
      ids({
        manner: "homicide",
        meContacted: "yes",
        injury: { place: "Street", atWork: "no", howOccurred: "Shot by another person" },
        lines: { a: ["Gunshot wound of chest", "Minutes"], b: ["Hemorrhagic shock", "Minutes"] },
      }),
    ).toContain("CC-INJURY-LOWEST-LINE");
  });

  it("suggests following up pending and undetermined manners", () => {
    expect(ids({ manner: "pending", lines: { ...CLEAN.lines } })).toContain("CC-MANNER-PENDING");
    expect(ids({ manner: "undetermined", lines: { ...CLEAN.lines } })).toContain(
      "CC-MANNER-UNDETERMINED",
    );
  });
});

describe("checkbox items", () => {
  it("checks the autopsy items", () => {
    expect(ids({ autopsy: "", lines: { ...CLEAN.lines } })).toContain("CC-AUTOPSY-MISSING");
    expect(ids({ autopsy: "yes", lines: { ...CLEAN.lines } })).toContain("CC-AUTOPSY-FINDINGS");
    expect(ids({ autopsy: "no", autopsyAvailable: "yes", lines: { ...CLEAN.lines } })).toContain(
      "CC-AUTOPSY-FINDINGS",
    );
  });

  it("checks the tobacco item", () => {
    expect(ids({ tobacco: "", lines: { ...CLEAN.lines } })).toContain("CC-TOBACCO-MISSING");
    expect(ids({ lines: { a: ["Emphysema", "10 years"] } })).toContain("CC-TOBACCO-CONSIDER");
    expect(ids({ tobacco: "yes", lines: { a: ["Emphysema", "10 years"] } })).not.toContain(
      "CC-TOBACCO-CONSIDER",
    );
  });

  it("checks pregnancy status against sex and age", () => {
    const female = { sex: "female", lines: { ...CLEAN.lines } } as const;
    expect(ids({ ...female, ageYears: 30 })).toContain("CC-PREGNANCY-MISSING");
    expect(ids({ ...female, ageYears: 30, pregnancy: "not_pregnant_past_year" })).not.toContain(
      "CC-PREGNANCY-MISSING",
    );
    expect(
      ids({ sex: "male", pregnancy: "unknown_past_year", lines: { ...CLEAN.lines } }),
    ).toContain("CC-PREGNANCY-MALE");
    expect(ids({ ...female, ageYears: 52, pregnancy: "pregnant_at_death" })).toContain(
      "CC-PREGNANCY-AGE-VERIFY",
    );
    expect(ids({ ...female, ageYears: 30, pregnancy: "pregnant_within_42_days" })).toContain(
      "CC-PREGNANCY-CAUSE",
    );
    expect(
      ids({
        sex: "female",
        ageYears: 30,
        pregnancy: "pregnant_within_42_days",
        lines: { a: ["Postpartum hemorrhage", "Hours"], b: ["Uterine atony", "Hours"] },
      }),
    ).not.toContain("CC-PREGNANCY-CAUSE");
  });
});

describe("interval parsing", () => {
  it("reads common forms", () => {
    expect(parseInterval("About 3 years")).toEqual({
      kind: "range",
      min: 3 * 365 * 1440,
      max: 3 * 365 * 1440,
    });
    expect(parseInterval("Unknown")).toEqual({ kind: "unknown" });
    expect(parseInterval("Hours")).toMatchObject({ kind: "range", min: 60 });
    expect(parseInterval("2 to 3 days")).toMatchObject({
      kind: "range",
      min: 2 * 1440,
      max: 3 * 1440,
    });
    expect(parseInterval("10d")).toMatchObject({ kind: "range", min: 10 * 1440 });
    expect(parseInterval("since childhood").kind).toBe("unreadable");
  });

  it("only reports an order problem when it is certain", () => {
    expect(startsLater(parseInterval("2 days"), parseInterval("5 years"))).toBe(true);
    expect(startsLater(parseInterval("Years"), parseInterval("5 years"))).toBe(false);
    expect(startsLater(parseInterval("Unknown"), parseInterval("5 years"))).toBe(false);
  });
});

describe("coverage of the rule catalogue", () => {
  /** One synthetic worksheet per rule that must make it fire. Guards against dead rules. */
  const TRIGGERS: Record<string, Parameters<typeof makeWorksheet>[0]> = {
    "CC-LINE-A-EMPTY": { lines: { b: ["Pneumonia", "3 days"] } },
    "CC-LINE-GAP": { lines: { a: ["Pneumonia", "3 days"], c: ["Lung adenocarcinoma", "1 year"] } },
    "CC-MULTIPLE-CONDITIONS": { lines: { a: ["Pneumonia; sepsis", "3 days"] } },
    "CC-DUE-TO-ON-LINE": { lines: { a: ["Pneumonia secondary to influenza", "3 days"] } },
    "CC-INTERVAL-MISSING": { lines: { a: ["Pneumonia", ""] } },
    "CC-INTERVAL-DASH": { lines: { a: ["Pneumonia", "--"] } },
    "CC-INTERVAL-ORDER": { lines: { a: ["Pneumonia", "1 year"], b: ["Influenza", "1 day"] } },
    "CC-PARENTHETICAL": { lines: { a: ["Pneumonia (bacterial)", "3 days"] } },
    "CC-ICD-CODE": { lines: { a: ["I21.9", "3 days"] } },
    "CC-NUMBERED": { lines: { a: ["1) Pneumonia", "3 days"] } },
    "CC-PART-II-SEQUENCE": { lines: { ...CLEAN.lines }, partII: "Anemia due to blood loss" },
    "CC-PART-II-DUPLICATE": { lines: { ...CLEAN.lines }, partII: "Acute myocardial infarction" },
    "CC-DUPLICATE-LINE": { lines: { a: ["Sepsis", "1 day"], b: ["Sepsis", "1 day"] } },
    "CC-UNKNOWN": { lines: { a: ["Unknown", "Unknown"] } },
    "CC-MECHANISM-UNDERLYING": { lines: { a: ["Respiratory arrest", "Minutes"] } },
    "CC-MECHANISM-WITH-CAUSE": { lines: { a: ["Cardiac arrest", "Minutes"], b: CLEAN.lines.b } },
    "CC-OLD-AGE": { lines: { a: ["Old age", "Years"] } },
    "CC-NONSPECIFIC-UNDERLYING": { lines: { a: ["Gastrointestinal hemorrhage", "1 day"] } },
    "CC-ORGAN-FAILURE": { lines: { a: ["Respiratory failure", "1 day"] } },
    "CC-ABBREVIATION": { lines: { a: ["COPD", "10 years"] } },
    "CC-POSSIBLE-ABBREVIATION": { lines: { a: ["QRSX syndrome", "10 years"] } },
    "CC-NEOPLASM-DETAIL": { lines: { a: ["Cancer", "1 year"] } },
    "CC-STROKE-TYPE": { lines: { a: ["Cerebrovascular accident", "2 days"] } },
    "CC-DEMENTIA-TYPE": { lines: { a: ["Dementia", "6 years"] } },
    "CC-DIABETES-TYPE": { lines: { a: ["Diabetes mellitus", "6 years"] } },
    "CC-ORGANISM": { lines: { a: ["Cellulitis of left leg", "6 days"] } },
    "CC-DRUG-SPECIFIC": { lines: { a: ["Drug toxicity", "Unknown"] } },
    "CC-PREMATURITY": { ageYears: 0, lines: { a: ["Prematurity", "1 day"] } },
    "CC-SIDS": { ageYears: 0, lines: { a: ["Sudden infant death syndrome", "Unknown"] } },
    "CC-MULTISYSTEM-PART-II": { lines: { ...CLEAN.lines }, partII: "Multisystem organ failure" },
    "CC-CARE-COMPLICATION": { lines: { a: ["Iatrogenic bowel perforation", "2 days"] } },
    "CC-INJURY-DETAIL": { lines: { a: ["Stab wound of chest", "Minutes"] } },
    "CC-MANNER-MISSING": { manner: "", lines: { ...CLEAN.lines } },
    "CC-EXTERNAL-NATURAL": { lines: { a: ["Drowning", "Minutes"] } },
    "CC-ME-REFERRAL": { lines: { a: ["Hypothermia", "1 day"] } },
    "CC-ME-REFERRAL-CHECK": { lines: { a: ["Seizure disorder", "10 years"] } },
    "CC-ME-NOT-CONTACTED": { manner: "suicide", lines: { a: ["Hanging", "Minutes"] } },
    "CC-ME-ITEM-MISSING": { meContacted: "", lines: { ...CLEAN.lines } },
    "CC-INJURY-ITEMS": {
      manner: "accident",
      meContacted: "yes",
      lines: { a: ["Drowning", "Minutes"] },
    },
    "CC-TRANSPORT-ROLE": {
      manner: "accident",
      meContacted: "yes",
      lines: { a: ["Blunt force injuries", "Minutes"] },
      injury: { place: "Road", atWork: "no", howOccurred: "Pedestrian struck by car" },
    },
    "CC-INJURY-LOWEST-LINE": { manner: "accident", meContacted: "yes", lines: { ...CLEAN.lines } },
    "CC-MANNER-PENDING": { manner: "pending", lines: { ...CLEAN.lines } },
    "CC-MANNER-UNDETERMINED": { manner: "undetermined", lines: { ...CLEAN.lines } },
    "CC-AUTOPSY-MISSING": { autopsy: "", lines: { ...CLEAN.lines } },
    "CC-AUTOPSY-FINDINGS": { autopsy: "yes", lines: { ...CLEAN.lines } },
    "CC-TOBACCO-MISSING": { tobacco: "", lines: { ...CLEAN.lines } },
    "CC-TOBACCO-CONSIDER": { lines: { a: ["Squamous cell carcinoma of larynx", "2 years"] } },
    "CC-PREGNANCY-MISSING": { sex: "female", lines: { ...CLEAN.lines } },
    "CC-PREGNANCY-MALE": { pregnancy: "pregnant_at_death", lines: { ...CLEAN.lines } },
    "CC-PREGNANCY-AGE-VERIFY": {
      sex: "female",
      ageYears: 8,
      pregnancy: "pregnant_at_death",
      lines: { ...CLEAN.lines },
    },
    "CC-PREGNANCY-CAUSE": {
      sex: "female",
      ageYears: 40,
      pregnancy: "pregnant_43_days_to_1_year",
      lines: { ...CLEAN.lines },
    },
  };

  it.each(RULES.map((r) => r.id))("%s can fire", (id) => {
    const patch = TRIGGERS[id];
    expect(patch, `no trigger written for ${id}`).toBeDefined();
    expect(ids(patch ?? {})).toContain(id);
  });
});
