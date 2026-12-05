import { cite, type Citation } from "./terms";

/**
 * Rule catalogue. The engine (`src/lib/engine/`) decides when a rule fires; this file holds what
 * each rule means, its default severity, the fix we suggest and where the guidance comes from.
 * Summaries are our own words. Page numbers refer to the printed page of the cited document.
 */

export type Severity = "error" | "warning" | "suggestion";
export const SEVERITIES: readonly Severity[] = ["error", "warning", "suggestion"];

export type RuleCategory = "structure" | "terms" | "specificity" | "manner" | "items";

export const CATEGORY_LABELS: Readonly<Record<RuleCategory, string>> = {
  structure: "Structure of Part I and Part II",
  terms: "Terms that cannot stand alone",
  specificity: "Specificity",
  manner: "Manner of death and referral",
  items: "Checkboxes (items 31 to 36)",
};

export interface Rule {
  id: string;
  category: RuleCategory;
  severity: Severity;
  title: string;
  /** What the guidance says, in our own words. */
  summary: string;
  /** What the certifier can do about it. */
  fix: string;
  /** Primary citation (source, section, url, verifiedOn). */
  source: string;
  section: string;
  url: string;
  verifiedOn: string;
  /** Further supporting citations. */
  alsoSee: readonly Citation[];
}

function rule(
  r: Omit<Rule, "source" | "section" | "url" | "verifiedOn" | "alsoSee">,
  primary: Citation,
  ...alsoSee: Citation[]
): Rule {
  return {
    ...r,
    source: primary.source,
    section: primary.section,
    url: primary.url,
    verifiedOn: primary.verifiedOn,
    alsoSee,
  };
}

const HB = (section: string) => cite("hb2023", section);

export const RULES: readonly Rule[] = [
  // ---------------------------------------------------------------- structure
  rule(
    {
      id: "CC-LINE-A-EMPTY",
      category: "structure",
      severity: "error",
      title: "Line a is empty",
      summary:
        "An immediate cause must always be entered on line a. It may be the only entry if that one condition caused the death.",
      fix: "Enter the final disease, injury or complication on line a, then work downwards.",
    },
    HB("Line a.: Immediate cause, p. 12"),
    cite("instructionsGeneral", "Item 32, Part I"),
  ),
  rule(
    {
      id: "CC-LINE-GAP",
      category: "structure",
      severity: "warning",
      title: "A line in the sequence is skipped",
      summary:
        "Part I is written one condition per line, each line giving rise to the one above it, with the underlying cause on the lowest line used. A blank line in the middle breaks that chain.",
      fix: "Move the entries up so the lines are consecutive (a, then b, then c).",
    },
    HB("Lines b., c., and d.: Due to (or as a consequence of), p. 12"),
  ),
  rule(
    {
      id: "CC-MULTIPLE-CONDITIONS",
      category: "structure",
      severity: "suggestion",
      title: "More than one condition on a line",
      summary:
        "Only one condition belongs on each line of Part I. Conditions that are not part of the same causal sequence go in Part II.",
      fix: "If these are separate conditions, put the one in the causal chain on this line and move the other to the line below (if it caused this one) or to Part II.",
    },
    HB("Lines b., c., and d.: Due to (or as a consequence of), p. 12"),
    cite("instructionsGeneral", "Item 32, Part I"),
  ),
  rule(
    {
      id: "CC-DUE-TO-ON-LINE",
      category: "structure",
      severity: "suggestion",
      title: "“Due to” written inside one line",
      summary:
        "Writing “due to” between conditions on the same line is acceptable only when more than four lines are needed.",
      fix: "Put the condition after “due to” on the next line down; it is free.",
    },
    HB("Lines b., c., and d.: Due to (or as a consequence of), p. 12"),
  ),
  rule(
    {
      id: "CC-INTERVAL-MISSING",
      category: "structure",
      severity: "warning",
      title: "Interval from onset to death left blank",
      summary:
        "An approximate interval between the presumed onset of each Part I condition and death should be given. Estimates and general terms (minutes, hours, days) are acceptable; if onset is unknown, write “Unknown”. The item should not be left blank.",
      fix: "Enter an approximate interval, or “Unknown”.",
    },
    HB("Approximate interval between onset and death, p. 13"),
  ),
  rule(
    {
      id: "CC-INTERVAL-DASH",
      category: "structure",
      severity: "suggestion",
      title: "Dash used in an interval",
      summary: "The handbook asks certifiers not to use dashes in the interval.",
      fix: "Write a single approximate value, for example “Approximately 3 days”.",
    },
    HB("Approximate interval between onset and death, p. 13"),
  ),
  rule(
    {
      id: "CC-INTERVAL-ORDER",
      category: "structure",
      severity: "warning",
      title: "Intervals do not fit the sequence",
      summary:
        "Each condition in Part I should have caused the one above it, so a lower line normally began at least as long before death as the line above. NCHS notes the intervals are a useful check on the reported sequence.",
      fix: "Check the order of the lines and the intervals. If the lower condition really began later, it probably did not cause the one above it.",
    },
    HB("Approximate interval between onset and death, p. 13"),
    HB("Cause of death, p. 9"),
  ),
  rule(
    {
      id: "CC-PARENTHETICAL",
      category: "structure",
      severity: "suggestion",
      title: "Parenthetical statement",
      summary: "Parenthetical statements should not be used in the cause-of-death section.",
      fix: "Rewrite the entry as plain words without brackets.",
    },
    HB("Part I of the cause-of-death section, p. 12"),
  ),
  rule(
    {
      id: "CC-ICD-CODE",
      category: "structure",
      severity: "warning",
      title: "ICD code written as a cause",
      summary:
        "ICD codes should not be entered as causes. NCHS assigns codes from the words the certifier writes.",
      fix: "Replace the code with the full name of the condition.",
    },
    HB("Part I of the cause-of-death section, p. 12"),
  ),
  rule(
    {
      id: "CC-NUMBERED",
      category: "structure",
      severity: "suggestion",
      title: "Causes are numbered",
      summary: "Causes should not be numbered; the lines a to d already order them.",
      fix: "Remove the number.",
    },
    HB("Part I of the cause-of-death section, p. 12"),
  ),
  rule(
    {
      id: "CC-PART-II-SEQUENCE",
      category: "structure",
      severity: "warning",
      title: "Part II continues the sequence",
      summary:
        "Part II must not be used to continue the Part I sequence. It is for other significant conditions that contributed to death but did not lead to the underlying cause.",
      fix: "Move the causal chain into Part I (use “due to” on the last line only if more than four lines are needed). Separate Part II conditions with commas or semicolons.",
    },
    HB("Lines b., c., and d.: Due to (or as a consequence of), p. 12"),
    HB("Part II of the cause-of-death section, p. 14"),
  ),
  rule(
    {
      id: "CC-PART-II-DUPLICATE",
      category: "structure",
      severity: "suggestion",
      title: "Same condition in Part I and Part II",
      summary: "Part II is for conditions that were not reported in the Part I chain of events.",
      fix: "Keep the condition in one place: Part I if it is in the causal chain, otherwise Part II.",
    },
    HB("Part II of the cause-of-death section, p. 14"),
  ),
  rule(
    {
      id: "CC-DUPLICATE-LINE",
      category: "structure",
      severity: "warning",
      title: "Same condition on two lines",
      summary:
        "Each condition in Part I should cause the condition above it. A condition cannot be its own cause.",
      fix: "Remove the repeated line, or replace it with the condition that caused it.",
    },
    HB("Cause of death, p. 9"),
  ),
  rule(
    {
      id: "CC-UNKNOWN",
      category: "structure",
      severity: "suggestion",
      title: "Cause entered as unknown",
      summary:
        "“Unknown” is acceptable when a cause cannot be established with reasonable medical certainty, but only as a last resort after every effort, including autopsy where possible.",
      fix: "If any part of the sequence is known, enter it and qualify the uncertain parts (for example “probable”). Consider an autopsy or consulting the medical examiner or coroner.",
    },
    HB("Doubt and cause of death, p. 14"),
    HB("Common Problems in Death Certification, p. 31"),
  ),

  // ---------------------------------------------------------------- terms
  rule(
    {
      id: "CC-MECHANISM-UNDERLYING",
      category: "terms",
      severity: "error",
      title: "Terminal event as the underlying cause",
      summary:
        "Mechanisms such as cardiac arrest or respiratory arrest only attest to the fact of death. They must not be the immediate or underlying cause without the disease that produced them.",
      fix: "Report the disease or injury that led to the terminal event on the line(s) below, or replace the mechanism with that disease.",
    },
    cite("certificate2003", "Item 32, Part I instruction"),
    HB("Line a.: Immediate cause, p. 12"),
    HB("Common Problems in Death Certification, p. 32"),
  ),
  rule(
    {
      id: "CC-MECHANISM-WITH-CAUSE",
      category: "terms",
      severity: "suggestion",
      title: "Terminal event above its cause",
      summary:
        "If a mechanism is entered on line a, its cause must be listed on the line(s) below it. Here a cause is given below, which is acceptable, but the mechanism adds little information.",
      fix: "Consider starting line a with the disease process instead of the terminal event.",
    },
    cite("instructionsGeneral", "Item 32, Part I"),
    HB("Line a.: Immediate cause, p. 12"),
  ),
  rule(
    {
      id: "CC-OLD-AGE",
      category: "terms",
      severity: "error",
      title: "Old age or senescence as a cause",
      summary:
        "Terms such as senescence, infirmity, old age and advanced age have little public health value, and age is already recorded elsewhere on the certificate. An older decedent should have a clear etiological sequence if possible.",
      fix: "Choose the single sequence that best describes the process leading to death; put other conditions in Part II. If no sequence can be determined, consult the medical examiner or coroner.",
    },
    HB("Common Problems in Death Certification, p. 31"),
    cite("problems", "The Elderly"),
  ),
  rule(
    {
      id: "CC-NONSPECIFIC-UNDERLYING",
      category: "terms",
      severity: "warning",
      title: "Process without an etiology as the underlying cause",
      summary:
        "NCHS lists processes (for example sepsis, pneumonia, cirrhosis, pulmonary embolism) that need their etiology reported and should not be the underlying cause. If the etiology cannot be found, say so explicitly.",
      fix: "Add the condition that caused this process on the line below, or qualify it as of unknown, undetermined or unspecified etiology.",
    },
    HB("Common Problems in Death Certification, pp. 32 to 33"),
    cite("instructionsGeneral", "Common problems in death certification"),
    cite("problems", "Avoid Ambiguity"),
  ),
  rule(
    {
      id: "CC-ORGAN-FAILURE",
      category: "terms",
      severity: "warning",
      title: "Organ system failure without its cause",
      summary:
        "When an organ system failure such as heart, liver, kidney or respiratory failure is listed, its etiology should always be reported on the line(s) beneath it.",
      fix: "Add the disease that caused the organ failure below it, for example “renal failure” due to “type 1 diabetes mellitus”.",
    },
    HB("Instructions for Certifying Cause of Death, p. 11"),
    cite("instructionsGeneral", "Item 32, Part I"),
  ),
  rule(
    {
      id: "CC-ABBREVIATION",
      category: "terms",
      severity: "warning",
      title: "Abbreviation",
      summary:
        "Abbreviations should not be used in the cause-of-death section. Many have more than one meaning.",
      fix: "Write the term in full.",
    },
    cite("certificate2003", "Item 32, Part I instruction"),
    HB("General Instructions for Completing Death Certificates, p. 7"),
    HB("Part I of the cause-of-death section, p. 12"),
  ),
  rule(
    {
      id: "CC-POSSIBLE-ABBREVIATION",
      category: "terms",
      severity: "suggestion",
      title: "Possible abbreviation",
      summary:
        "A short capitalised word may be an abbreviation. Abbreviations should not be used in the cause-of-death section.",
      fix: "If this is an abbreviation, write it in full.",
    },
    HB("Part I of the cause-of-death section, p. 12"),
  ),

  // ---------------------------------------------------------------- specificity
  rule(
    {
      id: "CC-NEOPLASM-DETAIL",
      category: "specificity",
      severity: "warning",
      title: "Cancer without primary site or type",
      summary:
        "For a neoplasm give the primary site (or state it is unknown), any secondary sites, and whether it is benign or malignant; if known, add cell type, grade or stage and the part or lobe affected.",
      fix: "For example “Well-differentiated squamous cell carcinoma of the left upper lobe of the lung”, or “Metastatic adenocarcinoma, primary site unknown”.",
    },
    HB("Instructions for Certifying Cause of Death, p. 11"),
    cite("problems", "Avoid Ambiguity (neoplasms)"),
  ),
  rule(
    {
      id: "CC-STROKE-TYPE",
      category: "specificity",
      severity: "warning",
      title: "Stroke without type",
      summary: "For stroke deaths, specify whether it was a hemorrhage or an infarction.",
      fix: "For example “Cerebral infarction” or “Intracerebral hemorrhage”, with its cause below if known.",
    },
    HB("Instructions for Certifying Cause of Death, p. 11"),
  ),
  rule(
    {
      id: "CC-DEMENTIA-TYPE",
      category: "specificity",
      severity: "warning",
      title: "Dementia without type",
      summary:
        "When dementia is reported, specify the type (for example Alzheimer disease, vascular dementia or Lewy body dementia). If suspected but not definitive, qualify it as possible, probable or presumed.",
      fix: "Name the type of dementia, qualified if needed.",
    },
    HB("Instructions for Certifying Cause of Death, p. 11"),
  ),
  rule(
    {
      id: "CC-DIABETES-TYPE",
      category: "specificity",
      severity: "warning",
      title: "Diabetes without type",
      summary:
        "When diabetes is reported, specify the type: type 1, type 2, gestational, monogenic, or another specific type.",
      fix: "For example “Type 2 diabetes mellitus”.",
    },
    HB("Instructions for Certifying Cause of Death, p. 11"),
  ),
  rule(
    {
      id: "CC-ORGANISM",
      category: "specificity",
      severity: "suggestion",
      title: "Infection without organism",
      summary:
        "For infectious diseases, and conditions such as pneumonia or sepsis that arise from an infection, name the organism if it is known.",
      fix: "Add the organism if known (for example “Streptococcus pneumoniae pneumonia”), or leave as is if it was not identified.",
    },
    HB("Instructions for Certifying Cause of Death, p. 11"),
  ),
  rule(
    {
      id: "CC-DRUG-SPECIFIC",
      category: "specificity",
      severity: "warning",
      title: "Drug not named",
      summary:
        "For drug-related deaths name every substance involved (no brand names; check spelling). If the drug cannot be identified, give the class. Avoid broad words such as drug, medicine, multidrug, polysubstance and polypharmacy. Drug overdose or poisoning should be reported to the medical examiner or coroner.",
      fix: "Replace the broad term with each specific substance, for example “Combined fentanyl and methamphetamine toxicity”.",
    },
    HB("Instructions for Certifying Cause of Death, pp. 11 to 12"),
  ),
  rule(
    {
      id: "CC-PREMATURITY",
      category: "specificity",
      severity: "warning",
      title: "Prematurity without its etiology",
      summary:
        "“Prematurity” should not be entered without explaining why the infant was premature. Maternal conditions that started the sequence should be reported too.",
      fix: "Add the cause of prematurity below it, for example a maternal condition such as placental abruption.",
    },
    HB("Common Problems in Death Certification, p. 31"),
    cite("problems", "Infant Deaths"),
  ),
  rule(
    {
      id: "CC-SIDS",
      category: "specificity",
      severity: "warning",
      title: "Sudden infant death syndrome",
      summary:
        "When the cause is unknown or SIDS is suspected, the case should be referred to the medical examiner or coroner for a complete investigation. SIDS applies to infants under 1 year with no cause found after scene investigation, clinical history review and a complete autopsy.",
      fix: "Confirm the case was referred and investigated. If the investigation was incomplete, NCHS guidance allows “presumed” SIDS.",
    },
    HB("Common Problems in Death Certification, p. 31"),
    cite("problems", "Infant Deaths"),
  ),
  rule(
    {
      id: "CC-MULTISYSTEM-PART-II",
      category: "specificity",
      severity: "suggestion",
      title: "Multiple system failure without the systems",
      summary:
        "“Multiple system failure” can go in Part II, but the systems involved should be named so the information is captured.",
      fix: "Name the systems, for example “Hepatic and renal failure”.",
    },
    HB("Common Problems in Death Certification, p. 31"),
    cite("problems", "The Elderly"),
  ),
  rule(
    {
      id: "CC-CARE-COMPLICATION",
      category: "specificity",
      severity: "suggestion",
      title: "Complication of medical or surgical care",
      summary:
        "If the immediate cause arose from a complication or an error of surgery or other treatment, report the condition being treated, the procedure, the complication or error, and its result. Some states require these deaths to be referred to the medical examiner or coroner.",
      fix: "Make sure the chain names the condition treated, the procedure and the complication, and check your state's referral rules.",
    },
    HB("Lines b., c., and d.: Due to (or as a consequence of), p. 13"),
  ),
  rule(
    {
      id: "CC-INJURY-DETAIL",
      category: "specificity",
      severity: "suggestion",
      title: "Injury without the trauma and impairment",
      summary:
        "For each fatal injury, report the trauma (for example transection of a vessel) and the impairment of function (for example air embolism) as well as the injury itself.",
      fix: "Add the trauma and the impairment of function above the injury, with the injury on the lowest line.",
    },
    HB("Instructions for Certifying Cause of Death, p. 12"),
  ),

  // ---------------------------------------------------------------- manner and referral
  rule(
    {
      id: "CC-MANNER-MISSING",
      category: "manner",
      severity: "error",
      title: "Manner of death not selected",
      summary: "Manner of death (item 37) must be completed for every death.",
      fix: "Select the manner. Deaths not due to external causes are “Natural”.",
    },
    HB("Item 37, Manner of death, p. 43"),
  ),
  rule(
    {
      id: "CC-EXTERNAL-NATURAL",
      category: "manner",
      severity: "error",
      title: "Injury or poisoning wording with manner “Natural”",
      summary:
        "Only deaths not due to external causes are “Natural”. All deaths due to external causes (injury or poisoning) must be referred to the medical examiner or coroner, who usually certifies them; if the medical examiner or coroner declines jurisdiction, the manner must reflect the circumstances.",
      fix: "Refer the death to the medical examiner or coroner. If jurisdiction is declined, select the manner that fits the circumstances and complete items 38 to 44.",
    },
    HB("Item 37, Manner of death, pp. 43 to 44"),
    HB("Items 38 to 44, Accident or injury, p. 44"),
    cite("mehb2003", "Trauma as a cause of death, p. 20"),
  ),
  rule(
    {
      id: "CC-ME-REFERRAL",
      category: "manner",
      severity: "warning",
      title: "Condition that may need medical examiner or coroner referral",
      summary:
        "NCHS lists conditions (for example falls, fractures, choking, burns, surgery) that may seem natural but can be complications of an injury or poisoning, even one long ago. Such deaths should be referred regardless of the interval between injury and death.",
      fix: "If an injury, poisoning or complication contributed, refer the death to the medical examiner or coroner and record that in item 31.",
    },
    HB("Common Problems in Death Certification, p. 33"),
    cite("instructionsGeneral", "Common problems in death certification"),
  ),
  rule(
    {
      id: "CC-ME-REFERRAL-CHECK",
      category: "manner",
      severity: "suggestion",
      title: "Check for an earlier injury",
      summary:
        "Some usually natural conditions on the NCHS referral list (sepsis, pulmonary emboli, seizure disorder, subarachnoid hemorrhage) can be late effects of an injury.",
      fix: "If this condition followed an injury or poisoning (for example a fracture or a head injury), refer the death to the medical examiner or coroner.",
    },
    HB("Common Problems in Death Certification, p. 33"),
  ),
  rule(
    {
      id: "CC-ME-NOT-CONTACTED",
      category: "manner",
      severity: "error",
      title: "Accident, suicide or homicide without medical examiner or coroner",
      summary:
        "In cases of accident, suicide or homicide, the medical examiner or coroner must be notified (item 31).",
      fix: "Notify the medical examiner or coroner and answer item 31 “Yes”.",
    },
    HB("Item 31, Was medical examiner or coroner contacted?, p. 41"),
    HB("Other items for medical certification, p. 15"),
  ),
  rule(
    {
      id: "CC-ME-ITEM-MISSING",
      category: "manner",
      severity: "warning",
      title: "Item 31 not answered",
      summary:
        "Item 31 records whether the medical examiner or coroner was contacted about this death. It should not be left blank.",
      fix: "Answer “Yes” or “No”.",
    },
    HB("Item 31, Was medical examiner or coroner contacted?, p. 41"),
  ),
  rule(
    {
      id: "CC-INJURY-ITEMS",
      category: "manner",
      severity: "warning",
      title: "Injury items incomplete",
      summary:
        "When injury or poisoning caused or contributed to death, or the manner is anything other than natural, items 38 to 44 must be completed, including where and how the injury occurred and whether it was at work.",
      fix: "Complete the injury block: place of injury (general type), injury at work, how the injury occurred, and transportation role if relevant.",
    },
    HB("Items 38 to 44, Accident or injury, p. 44"),
    HB("Item 41, Injury at work?, p. 46"),
    cite("instructionsInjury", "Items 38 to 44"),
  ),
  rule(
    {
      id: "CC-TRANSPORT-ROLE",
      category: "manner",
      severity: "warning",
      title: "Transportation role not given",
      summary:
        "For a transportation injury, item 44 records the decedent's role: driver or operator, passenger, pedestrian, or other.",
      fix: "Select the decedent's role in item 44.",
    },
    HB("Item 44, If transportation injury, specify, p. 47"),
  ),
  rule(
    {
      id: "CC-INJURY-LOWEST-LINE",
      category: "manner",
      severity: "suggestion",
      title: "Injury not on the lowest line",
      summary:
        "In a violent death the external violence or accident happened first, so the injury belongs on the lowest line used in Part I, below the conditions it caused.",
      fix: "Put the injury or poisoning (for example “Blunt force injuries of head”) on the lowest line used.",
    },
    HB("Part I of the cause-of-death section, p. 12"),
  ),
  rule(
    {
      id: "CC-MANNER-PENDING",
      category: "manner",
      severity: "suggestion",
      title: "Manner pending investigation",
      summary:
        "“Pending investigation” is for when the manner cannot be determined within the time limit for filing. It must be updated later; the known cause of death should still be entered.",
      fix: "File the supplemental report or amendment once the investigation is complete.",
    },
    HB("Item 37, Manner of death, p. 43"),
    cite("mehb2003", "Deferred pending investigation, pp. 22 to 23"),
  ),
  rule(
    {
      id: "CC-MANNER-UNDETERMINED",
      category: "manner",
      severity: "suggestion",
      title: "Manner could not be determined",
      summary:
        "“Could not be determined” is only for when it is impossible to determine the manner after thorough investigation. It is not a substitute for “Pending investigation”.",
      fix: "Use this only after the investigation is complete.",
    },
    HB("Item 37, Manner of death, p. 43"),
    cite("mehb2003", "Manner of death, pp. 19 and 21"),
  ),

  // ---------------------------------------------------------------- checkbox items
  rule(
    {
      id: "CC-AUTOPSY-MISSING",
      category: "items",
      severity: "warning",
      title: "Autopsy item not answered",
      summary: "Item 33 is “Yes” if a partial or complete autopsy was performed, otherwise “No”.",
      fix: "Answer item 33.",
    },
    HB("Item 33, Was an autopsy performed?, p. 41"),
  ),
  rule(
    {
      id: "CC-AUTOPSY-FINDINGS",
      category: "items",
      severity: "warning",
      title: "Autopsy findings item inconsistent",
      summary:
        "Item 34 says whether autopsy findings were available to complete the cause of death. Answer it when an autopsy was performed and leave it blank when none was.",
      fix: "Answer item 34 if item 33 is “Yes”; clear it if item 33 is “No”.",
    },
    HB("Item 34, Were autopsy findings available?, p. 42"),
    cite("instructionsGeneral", "Items 33 and 34, Autopsy"),
  ),
  rule(
    {
      id: "CC-TOBACCO-MISSING",
      category: "items",
      severity: "warning",
      title: "Tobacco item not answered",
      summary:
        "Item 35 asks whether, in the certifier's opinion, tobacco use contributed to death: Yes, Probably, No or Unknown.",
      fix: "Answer item 35.",
    },
    HB("Item 35, Did tobacco use contribute to death?, p. 42"),
  ),
  rule(
    {
      id: "CC-TOBACCO-CONSIDER",
      category: "items",
      severity: "suggestion",
      title: "Consider the tobacco item",
      summary:
        "The handbook gives emphysema, lung cancer, some heart disease, cancers of the head and neck, and fires started by smoking as examples where tobacco use may contribute.",
      fix: "Review item 35 in light of the conditions entered. This is your clinical judgement.",
    },
    HB("Item 35, Did tobacco use contribute to death?, p. 42"),
  ),
  rule(
    {
      id: "CC-PREGNANCY-MISSING",
      category: "items",
      severity: "warning",
      title: "Pregnancy item not answered for a female decedent",
      summary:
        "For a female decedent, item 36 records pregnancy status within the year before death. If she was not of reproductive age, select “Not pregnant within past year”.",
      fix: "Select one pregnancy status in item 36.",
    },
    HB("Item 36, If female, pregnancy status, p. 43"),
    cite("instructionsGeneral", "Item 36"),
  ),
  rule(
    {
      id: "CC-PREGNANCY-MALE",
      category: "items",
      severity: "error",
      title: "Pregnancy item answered for a male decedent",
      summary: "If the decedent was male, item 36 is left blank.",
      fix: "Clear item 36.",
    },
    HB("Item 36, If female, pregnancy status, p. 43"),
  ),
  rule(
    {
      id: "CC-PREGNANCY-AGE-VERIFY",
      category: "items",
      severity: "warning",
      title: "Pregnancy status unusual for the age",
      summary:
        "NCHS found checkbox errors, especially overreporting at older ages, and since 2018 does not use the checkbox alone in coding for decedents aged 45 and over. A female too young or too old to be fecund should be marked “Not pregnant within past year”.",
      fix: "Verify item 36. If pregnancy did contribute, state the pregnancy-related condition in the cause of death.",
    },
    cite(
      "nvsr69-2",
      "Abstract, p. 1; New Approach for Coding Maternal Deaths (2018 method), pp. 3 to 4",
    ),
    cite("instructionsGeneral", "Item 36"),
  ),
  rule(
    {
      id: "CC-PREGNANCY-CAUSE",
      category: "items",
      severity: "suggestion",
      title: "Pregnancy checked but not in the cause of death",
      summary:
        "For decedents aged 10 to 44, NCHS assigns a maternal underlying cause from the checkbox alone when the cause-of-death text does not mention pregnancy. An accurate checkbox matters, and so does describing any pregnancy-related condition.",
      fix: "Verify item 36. If pregnancy or its complications contributed, say so in Part I or Part II.",
    },
    cite(
      "nvsr69-2",
      "Abstract, p. 1; New Approach for Coding Maternal Deaths (2018 method), pp. 3 to 4",
    ),
  ),
];

export const RULES_BY_ID: ReadonlyMap<string, Rule> = new Map(RULES.map((r) => [r.id, r]));

export function getRule(id: string): Rule {
  const found = RULES_BY_ID.get(id);
  if (!found) throw new Error(`Unknown rule id ${id}`);
  return found;
}

/** Guidance shown alongside findings when the entry follows an accepted practice. */
export interface AcceptedPractice {
  id: string;
  title: string;
  summary: string;
  source: string;
  section: string;
  url: string;
  verifiedOn: string;
}

function practice(id: string, title: string, summary: string, c: Citation): AcceptedPractice {
  return {
    id,
    title,
    summary,
    source: c.source,
    section: c.section,
    url: c.url,
    verifiedOn: c.verifiedOn,
  };
}

export const ACCEPTED_PRACTICES: readonly AcceptedPractice[] = [
  practice(
    "OK-QUALIFIER",
    "Qualifier accepted",
    "“Probable”, “presumed” or “possible” is acceptable when a condition is suspected but not confirmed.",
    HB("Instructions for Certifying Cause of Death, p. 11"),
  ),
  practice(
    "OK-UNKNOWN-ETIOLOGY",
    "Unknown etiology stated",
    "Stating that an etiology is unknown, undetermined or unspecified shows it was not omitted by accident.",
    HB("Common Problems in Death Certification, pp. 31 and 33"),
  ),
];
