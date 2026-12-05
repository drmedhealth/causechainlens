import { z } from "zod";

/**
 * The cause-of-death section of the 2003 U.S. Standard Certificate of Death (items 31 to 44), as
 * a worksheet. Deliberately no decedent identifiers: no name, date of birth, dates of death or
 * injury, or address. Age and sex are only used by the pregnancy and infant rules.
 */

export const LINE_KEYS = ["a", "b", "c", "d"] as const;
export type LineKey = (typeof LINE_KEYS)[number];

export const YesNoSchema = z.enum(["", "yes", "no"]);
export type YesNo = z.infer<typeof YesNoSchema>;

export const MANNERS = [
  { value: "natural", label: "Natural" },
  { value: "accident", label: "Accident" },
  { value: "suicide", label: "Suicide" },
  { value: "homicide", label: "Homicide" },
  { value: "pending", label: "Pending investigation" },
  { value: "undetermined", label: "Could not be determined" },
] as const;
export const MannerSchema = z.enum([
  "",
  "natural",
  "accident",
  "suicide",
  "homicide",
  "pending",
  "undetermined",
]);
export type Manner = z.infer<typeof MannerSchema>;

export const TOBACCO_OPTIONS = [
  { value: "yes", label: "Yes" },
  { value: "probably", label: "Probably" },
  { value: "no", label: "No" },
  { value: "unknown", label: "Unknown" },
] as const;
export const TobaccoSchema = z.enum(["", "yes", "probably", "no", "unknown"]);
export type Tobacco = z.infer<typeof TobaccoSchema>;

export const PREGNANCY_OPTIONS = [
  { value: "not_pregnant_past_year", label: "Not pregnant within past year" },
  { value: "pregnant_at_death", label: "Pregnant at time of death" },
  { value: "pregnant_within_42_days", label: "Not pregnant, but pregnant within 42 days of death" },
  {
    value: "pregnant_43_days_to_1_year",
    label: "Not pregnant, but pregnant 43 days to 1 year before death",
  },
  { value: "unknown_past_year", label: "Unknown if pregnant within the past year" },
] as const;
export const PregnancySchema = z.enum([
  "",
  "not_pregnant_past_year",
  "pregnant_at_death",
  "pregnant_within_42_days",
  "pregnant_43_days_to_1_year",
  "unknown_past_year",
]);
export type Pregnancy = z.infer<typeof PregnancySchema>;

export const SexSchema = z.enum(["", "female", "male", "unknown"]);
export type Sex = z.infer<typeof SexSchema>;

export const TRANSPORT_OPTIONS = [
  { value: "driver", label: "Driver/Operator" },
  { value: "passenger", label: "Passenger" },
  { value: "pedestrian", label: "Pedestrian" },
  { value: "other", label: "Other" },
] as const;
export const TransportSchema = z.enum(["", "driver", "passenger", "pedestrian", "other"]);
export type Transport = z.infer<typeof TransportSchema>;

/** Ages at or above this are shown and stored as "90 or older" (no exact old ages kept). */
export const AGE_CAP = 90;

const text = (max: number) => z.string().max(max);

export const CauseLineSchema = z.object({ text: text(240), interval: text(60) });
export type CauseLine = z.infer<typeof CauseLineSchema>;

export const WorksheetSchema = z.object({
  partI: z.object({
    a: CauseLineSchema,
    b: CauseLineSchema,
    c: CauseLineSchema,
    d: CauseLineSchema,
  }),
  partII: text(600),
  /** Item 31. */
  meContacted: YesNoSchema,
  /** Item 33. */
  autopsy: YesNoSchema,
  /** Item 34. */
  autopsyAvailable: YesNoSchema,
  /** Item 35. */
  tobacco: TobaccoSchema,
  sex: SexSchema,
  /** Whole years; 0 means under 1 year; capped at AGE_CAP. null when not given. */
  ageYears: z.number().int().min(0).max(AGE_CAP).nullable(),
  /** Item 36. */
  pregnancy: PregnancySchema,
  /** Item 37. */
  manner: MannerSchema,
  /** Items 40, 41, 43, 44. Dates, times and addresses (38, 39, 42) are not collected. */
  injury: z.object({
    place: text(120),
    atWork: YesNoSchema,
    howOccurred: text(300),
    transport: TransportSchema,
    transportOther: text(60),
  }),
});
export type Worksheet = z.infer<typeof WorksheetSchema>;

export function emptyWorksheet(): Worksheet {
  const line = (): CauseLine => ({ text: "", interval: "" });
  return {
    partI: { a: line(), b: line(), c: line(), d: line() },
    partII: "",
    meContacted: "",
    autopsy: "",
    autopsyAvailable: "",
    tobacco: "",
    sex: "",
    ageYears: null,
    pregnancy: "",
    manner: "",
    injury: { place: "", atWork: "", howOccurred: "", transport: "", transportOther: "" },
  };
}

export function clampAge(value: number | null): number | null {
  if (value === null || !Number.isFinite(value)) return null;
  return Math.min(AGE_CAP, Math.max(0, Math.floor(value)));
}

export const MANNER_LABEL: Readonly<Record<Exclude<Manner, "">, string>> = Object.fromEntries(
  MANNERS.map((m) => [m.value, m.label]),
) as Record<Exclude<Manner, "">, string>;
