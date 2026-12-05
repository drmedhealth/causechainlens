import type { TermEntry, TermList } from "@/data/terms";

/** Lower case, straight quotes, single spaces. Matching is done on this form. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

/** Comparable form of a whole condition (for duplicate detection). */
export function conditionKey(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const regexCache = new Map<string, RegExp>();

/** Whole-word, case-insensitive pattern where spaces and hyphens are interchangeable. */
export function termRegex(phrase: string): RegExp {
  const cached = regexCache.get(phrase);
  if (cached) return cached;
  const body = escapeRegExp(normalize(phrase)).replace(/(?:\\-|\s)+/g, "[\\s-]+");
  const re = new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`, "gi");
  regexCache.set(phrase, re);
  return re;
}

export interface TermMatch {
  entry: TermEntry;
  /** The text as it appears in the input. */
  matched: string;
  start: number;
  end: number;
}

function phrasesOf(entry: TermEntry): string[] {
  // "Dementia (when not otherwise specified)" is matched through its aliases only.
  const canonical = entry.term.includes("(") ? [] : [entry.term];
  return [...canonical, ...(entry.aliases ?? [])];
}

/**
 * Finds the entries of `list` that occur in `text`. Overlapping matches keep the longest one, so
 * "septic shock" wins over "shock" and "congestive heart failure" over "heart failure".
 */
export function findTerms<E extends TermEntry>(
  text: string,
  list: TermList & { terms: readonly E[] },
): (TermMatch & { entry: E })[] {
  const source = normalize(text);
  const hits: (TermMatch & { entry: E })[] = [];
  for (const entry of list.terms) {
    for (const phrase of phrasesOf(entry)) {
      const re = termRegex(phrase);
      re.lastIndex = 0;
      for (let m = re.exec(source); m; m = re.exec(source)) {
        hits.push({ entry, matched: m[0], start: m.index, end: m.index + m[0].length });
      }
    }
  }
  hits.sort((x, y) => y.end - y.start - (x.end - x.start) || x.start - y.start);
  const kept: (TermMatch & { entry: E })[] = [];
  for (const hit of hits) {
    const overlaps = kept.some((k) => hit.start < k.end && k.start < hit.end);
    if (!overlaps && !kept.some((k) => k.entry === hit.entry)) kept.push(hit);
  }
  return kept.sort((x, y) => x.start - y.start);
}

/** Unique canonical terms of a match list, in order of appearance. */
export function termsOf(matches: readonly TermMatch[]): string[] {
  return [...new Set(matches.map((m) => m.entry.term))];
}

/** Joins words as "a", "a and b", "a, b and c" with curly quotes. */
export function quoteList(items: readonly string[]): string {
  const quoted = items.map((i) => `“${i}”`);
  if (quoted.length <= 1) return quoted.join("");
  return `${quoted.slice(0, -1).join(", ")} and ${quoted.at(-1) ?? ""}`;
}
