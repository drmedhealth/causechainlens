/**
 * The official public documents every rule cites. All are U.S. federal government works (public
 * domain). Summaries elsewhere in `src/data/` are written in our own words; only short phrases
 * are quoted. `verifiedOn` is the date the document was fetched and the cited passage re-read.
 */

export const RULES_VERIFIED_ON = "2026-12-05";

export const SOURCE_IDS = [
  "hb2023",
  "hb2003",
  "mehb2003",
  "problems",
  "writing",
  "instructionsGeneral",
  "instructionsInjury",
  "certificate2003",
  "nvsr69-2",
] as const;
export type SourceId = (typeof SOURCE_IDS)[number];

export interface SourceDoc {
  id: SourceId;
  title: string;
  publisher: string;
  /** Edition or date as printed on the document. */
  edition: string;
  url: string;
  verifiedOn: string;
  /** One line on what we use it for. */
  usedFor: string;
}

export const SOURCES: Readonly<Record<SourceId, SourceDoc>> = {
  hb2023: {
    id: "hb2023",
    title: "Physician's Handbook on Medical Certification of Death, 2023 Revision",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "September 2023 (for the 2003 U.S. Standard Certificate of Death)",
    url: "https://www.cdc.gov/nchs/data/nvss/handbook/2023-Physicians-mcod-handbook.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor:
      "Primary source: Part I and Part II rules, intervals, specificity, common problems, items 31 to 44.",
  },
  hb2003: {
    id: "hb2003",
    title: "Physicians' Handbook on Medical Certification of Death, 2003 Revision",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "2003 revision (for the 2003 U.S. Standard Certificate of Death)",
    url: "https://www.cdc.gov/nchs/data/misc/hb_cod.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor: "Earlier edition of the handbook; superseded by the 2023 revision for page citations.",
  },
  mehb2003: {
    id: "mehb2003",
    title:
      "Medical Examiners' and Coroners' Handbook on Death Registration and Fetal Death Reporting, 2003 Revision",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "2003 revision",
    url: "https://www.cdc.gov/nchs/data/misc/hb_me.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor:
      "Role of the medical examiner or coroner, manner-of-death definitions, pending and undetermined manner.",
  },
  problems: {
    id: "problems",
    title: "Possible Solutions to Common Problems in Death Certification",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "Web page, last reviewed November 6, 2015",
    url: "https://www.cdc.gov/nchs/nvss/writing-cod-statements/death_certification_problems.htm",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor: "Uncertainty, older and infant decedents, terms that need an etiology, neoplasms.",
  },
  writing: {
    id: "writing",
    title: "Writing Cause-of-Death Statements",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "Web page, last reviewed October 28, 2026",
    url: "https://www.cdc.gov/nchs/nvss/writing-cause-of-death-statements.htm",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor: "Index of NCHS certification guidance, including topic-specific guides.",
  },
  instructionsGeneral: {
    id: "instructionsGeneral",
    title: "Instructions for Completing the Cause-of-Death Section of the Death Certificate",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "Issued August 2004 (04-0377)",
    url: "https://www.cdc.gov/nchs/data/dvs/blue_form.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor:
      "One cause per line, mechanisms with etiology, organ system failure, items 33 to 37, terms needing etiology.",
  },
  instructionsInjury: {
    id: "instructionsInjury",
    title:
      "Instructions for Completing the Cause-of-Death Section of the Death Certificate for Injury and Poisoning",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "Issued August 2004 (04-0351)",
    url: "https://www.cdc.gov/nchs/data/dvs/red_form.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor: "Injury and poisoning certification and items 38 to 44.",
  },
  certificate2003: {
    id: "certificate2003",
    title: "U.S. Standard Certificate of Death",
    publisher: "CDC National Center for Health Statistics (NCHS)",
    edition: "Rev. 11/2003",
    url: "https://www.cdc.gov/nchs/data/dvs/death11-03final-acc.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor: "Item numbers and labels of the cause-of-death section (items 31 to 44).",
  },
  "nvsr69-2": {
    id: "nvsr69-2",
    title:
      "Maternal Mortality in the United States: Changes in Coding, Publication, and Data Release, 2018",
    publisher: "National Vital Statistics Reports, Vol. 69, No. 2 (NCHS)",
    edition: "January 30, 2020",
    url: "https://www.cdc.gov/nchs/data/nvsr/nvsr69/nvsr69-02-508.pdf",
    verifiedOn: RULES_VERIFIED_ON,
    usedFor: "How NCHS uses the pregnancy checkbox in coding (ages 10 to 44).",
  },
};

/** Where certifiers can look up ICD-10 codes themselves. We never assign codes. */
export const ICD_LOOKUP_URL = "https://icdcodefinder.com";
