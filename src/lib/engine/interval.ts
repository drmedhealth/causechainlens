/**
 * Reads the "approximate interval: onset to death" a certifier typed ("About 3 years",
 * "2 days", "Hours", "Unknown") into a range of minutes, so intervals on neighbouring lines can
 * be compared. Anything we cannot read returns null and is never flagged.
 */

const MINUTE = 1;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

const UNITS: readonly { re: RegExp; size: number; next: number }[] = [
  { re: /^(sec|secs|second|seconds)$/, size: 1 / 60, next: MINUTE },
  { re: /^(min|mins|minute|minutes)$/, size: MINUTE, next: HOUR },
  { re: /^(h|hr|hrs|hour|hours)$/, size: HOUR, next: DAY },
  { re: /^(d|day|days)$/, size: DAY, next: WEEK },
  { re: /^(wk|wks|week|weeks)$/, size: WEEK, next: MONTH },
  { re: /^(mo|mos|month|months)$/, size: MONTH, next: YEAR },
  { re: /^(y|yr|yrs|year|years)$/, size: YEAR, next: Number.POSITIVE_INFINITY },
];

const WORD_NUMBERS: Readonly<Record<string, number>> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  several: 3,
  few: 2,
};

export type ParsedInterval =
  { kind: "unknown" } | { kind: "range"; min: number; max: number } | { kind: "unreadable" };

function unitOf(word: string): { size: number; next: number } | null {
  for (const u of UNITS) if (u.re.test(word)) return { size: u.size, next: u.next };
  return null;
}

function numberOf(word: string): number | null {
  if (/^\d+(\.\d+)?$/.test(word)) return Number(word);
  return WORD_NUMBERS[word] ?? null;
}

export function parseInterval(raw: string): ParsedInterval {
  const text = raw
    .toLowerCase()
    .replace(/[–—]/g, "-")
    .replace(/\b(approximately|approx\.?|about|around|roughly|estimated|est\.?|~)\s*/g, "")
    .replace(/[~,]/g, " ")
    .trim();
  if (!text) return { kind: "unreadable" };
  if (/^(unknown|unk\.?|undetermined|not known)$/.test(text)) return { kind: "unknown" };

  const lessThan = /^(less than|under|<)\s*/.test(text);
  const moreThan = /^(more than|over|greater than|>|at least)\s*/.test(text) || /\+$/.test(text);
  const cleaned = text
    .replace(/^(less than|under|<|more than|over|greater than|>|at least)\s*/, "")
    .replace(/\+$/, "")
    .replace(/(\d)([a-z])/g, "$1 $2")
    .replace(/(\d)\s*-\s*(\d)/g, "$1 to $2");
  const words = cleaned.split(/\s+/).filter((w) => w && w !== "of");

  // "minutes", "hours", "years" alone: a general term, read as the whole band of that unit.
  if (words.length === 1) {
    const unit = unitOf(words[0] ?? "");
    if (unit) return { kind: "range", min: unit.size, max: unit.next };
  }

  // "<n> <unit>", "<n> to <m> <unit>", "a few <unit>".
  const unitWord = words.at(-1) ?? "";
  const unit = unitOf(unitWord);
  if (!unit) return { kind: "unreadable" };
  const nums = words.slice(0, -1).filter((w) => w !== "to" && w !== "a");
  const values = nums.map(numberOf);
  if (values.length === 0 || values.some((v) => v === null)) {
    if (nums.length === 0) return { kind: "range", min: unit.size, max: unit.next };
    return { kind: "unreadable" };
  }
  const numeric = values.filter((v): v is number => v !== null);
  const lo = Math.min(...numeric) * unit.size;
  const hi = Math.max(...numeric) * unit.size;
  if (lessThan) return { kind: "range", min: 0, max: hi };
  if (moreThan) return { kind: "range", min: lo, max: Number.POSITIVE_INFINITY };
  return { kind: "range", min: lo, max: hi };
}

/** True when the interval contains a dash (the handbook asks for none). */
export function hasDash(raw: string): boolean {
  return /[-–—]/.test(raw);
}

/**
 * True only when `lower` (a condition lower in Part I, so supposedly earlier) certainly began
 * after `upper`: its longest reading is shorter than the upper line's shortest reading.
 */
export function startsLater(lower: ParsedInterval, upper: ParsedInterval): boolean {
  if (lower.kind !== "range" || upper.kind !== "range") return false;
  return lower.max < upper.min;
}
