import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Wording the project must never use, anywhere in the code or docs. Built from fragments so this
 * file does not match itself.
 */
const BANNED = [
  ["diag", "nose"],
  ["AI ", "doctor"],
  ["FDA[- ]", "approved"],
  ["HIPAA[- ]", "compliant"],
].map(([a, b]) => new RegExp(`${a}${b}`, "i"));

/** No colour blends: solid colours only (the 3D glow is drawn by three.js, not CSS). */
const COLOUR_BLEND = new RegExp(["gradi", "ent"].join(""), "i");

const ROOT = process.cwd();
const SKIP = new Set(["node_modules", ".next", "out", ".git", "test-results", "playwright-report"]);
const EXTENSIONS = /\.(ts|tsx|mjs|js|css|md|yml|yaml|json|svg|example)$/;

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name) || name === "package-lock.json" || name.endsWith(".tsbuildinfo")) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return EXTENSIONS.test(name) ? [path] : [];
  });
}

const FILES = [
  ...walk(join(ROOT, "src")),
  ...walk(join(ROOT, "e2e")),
  ...walk(join(ROOT, "public")),
  ...walk(join(ROOT, ".github")),
  ...readdirSync(ROOT)
    .filter((n) => /\.(md|yaml|example)$/.test(n))
    .map((n) => join(ROOT, n)),
];

describe("project wording", () => {
  it("scans a meaningful set of files", () => {
    expect(FILES.length).toBeGreaterThan(50);
  });

  it.each(BANNED.map((re) => [re.source, re] as const))("never uses %s", (_name, re) => {
    const hits = FILES.filter((f) => re.test(readFileSync(f, "utf8"))).map((f) =>
      relative(ROOT, f),
    );
    expect(hits).toEqual([]);
  });

  it("uses no CSS colour blends in the source", () => {
    const hits = walk(join(ROOT, "src"))
      .filter((f) => COLOUR_BLEND.test(readFileSync(f, "utf8")))
      .map((f) => relative(ROOT, f));
    expect(hits).toEqual([]);
  });
});
