import { describe, expect, it } from "vitest";
import { z } from "zod";

import { evaluate } from "@/lib/engine/engine";
import { WorksheetSchema } from "@/lib/worksheet/types";

import { EXAMPLES } from "./examples";
import { ACCEPTED_PRACTICES, RULES, SEVERITIES } from "./rules";
import { RULES_VERIFIED_ON, SOURCES, SOURCE_IDS } from "./sources";
import { ABBREVIATIONS, ABBREVIATIONS_CITATIONS, ALL_TERM_LISTS } from "./terms";

const isoDate = z.iso.date();
const officialUrl = z
  .url()
  .refine((u) => u.startsWith("https://www.cdc.gov/nchs/"), "must be an official NCHS URL");

const CitationSchema = z.object({
  source: z.string().min(10),
  section: z.string().min(3),
  url: officialUrl,
  verifiedOn: isoDate,
});

const RuleSchema = CitationSchema.extend({
  id: z.string().regex(/^CC-[A-Z0-9-]+$/),
  category: z.enum(["structure", "terms", "specificity", "manner", "items"]),
  severity: z.enum(SEVERITIES),
  title: z.string().min(5),
  summary: z.string().min(30).max(500),
  fix: z.string().min(5),
  alsoSee: z.array(CitationSchema.extend({ sourceId: z.enum(SOURCE_IDS) })),
});

describe("rules data", () => {
  it("every rule has id, source, section, url and verifiedOn", () => {
    for (const rule of RULES) {
      const parsed = RuleSchema.safeParse(rule);
      expect(parsed.success, `${rule.id}: ${parsed.error?.message ?? ""}`).toBe(true);
    }
  });

  it("rule ids are unique", () => {
    const ids = RULES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("accepted practices are cited", () => {
    for (const p of ACCEPTED_PRACTICES) {
      expect(CitationSchema.safeParse(p).success, p.id).toBe(true);
    }
  });

  it("every source document is official and dated", () => {
    for (const id of SOURCE_IDS) {
      const doc = SOURCES[id];
      expect(doc.id).toBe(id);
      expect(officialUrl.safeParse(doc.url).success, id).toBe(true);
      expect(isoDate.safeParse(doc.verifiedOn).success).toBe(true);
    }
    expect(isoDate.safeParse(RULES_VERIFIED_ON).success).toBe(true);
  });

  it("every term list is cited and non-empty", () => {
    for (const list of ALL_TERM_LISTS) {
      expect(list.terms.length, list.id).toBeGreaterThan(0);
      expect(list.citations.length, list.id).toBeGreaterThan(0);
      for (const c of list.citations)
        expect(CitationSchema.safeParse(c).success, list.id).toBe(true);
    }
    for (const c of ABBREVIATIONS_CITATIONS) expect(CitationSchema.safeParse(c).success).toBe(true);
  });

  it("abbreviations are unique and expanded", () => {
    const seen = new Set<string>();
    for (const a of ABBREVIATIONS) {
      expect(seen.has(a.abbr), a.abbr).toBe(false);
      seen.add(a.abbr);
      expect(a.expansions.length).toBeGreaterThan(0);
    }
  });
});

describe("examples gallery", () => {
  it.each(EXAMPLES.map((e) => [e.id, e] as const))("%s is valid and improves", (_id, example) => {
    expect(WorksheetSchema.safeParse(example.before).success).toBe(true);
    expect(WorksheetSchema.safeParse(example.after).success).toBe(true);

    const before = evaluate(example.before);
    const after = evaluate(example.after);
    const fired = new Set(before.findings.map((f) => f.ruleId));
    for (const id of example.illustrates) expect(fired.has(id), `${example.id} → ${id}`).toBe(true);
    expect(before.counts.error + before.counts.warning).toBeGreaterThan(0);
    expect(after.counts.error, JSON.stringify(after.findings, null, 1)).toBe(0);
    expect(after.counts.warning, JSON.stringify(after.findings, null, 1)).toBe(0);
  });

  it("illustrated rule ids exist", () => {
    const ids = new Set(RULES.map((r) => r.id));
    for (const e of EXAMPLES) for (const id of e.illustrates) expect(ids.has(id), id).toBe(true);
  });
});
