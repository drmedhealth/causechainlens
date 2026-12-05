import { RULES_VERIFIED_ON, SOURCES, type SourceId } from "./sources";

/**
 * Curated term lists used by the worksheet validator. Every list carries the official document
 * and the exact section it was taken from. List membership follows the source; the aliases are
 * spelling variants we added so typed text matches (for example "cardiorespiratory arrest").
 */

export interface Citation {
  sourceId: SourceId;
  /** Document title, denormalised so a citation reads on its own. */
  source: string;
  /** Exact section, page or item in the document. */
  section: string;
  url: string;
  verifiedOn: string;
}

export function cite(sourceId: SourceId, section: string): Citation {
  const doc = SOURCES[sourceId];
  return { sourceId, source: doc.title, section, url: doc.url, verifiedOn: RULES_VERIFIED_ON };
}

export interface TermEntry {
  /** Canonical wording as printed in the source. */
  term: string;
  /** Extra spellings that should match (lower case). The canonical term always matches. */
  aliases?: readonly string[];
}

export interface TermList {
  id: string;
  label: string;
  citations: readonly Citation[];
  terms: readonly TermEntry[];
}

const t = (term: string, ...aliases: string[]): TermEntry =>
  aliases.length ? { term, aliases } : { term };

/**
 * Terminal events (mechanisms). The certificate's Part I instruction names cardiac arrest,
 * respiratory arrest and ventricular fibrillation; the handbook's list of processes that are not
 * an underlying cause adds cardiopulmonary arrest, pulmonary arrest and sudden death.
 */
export const MECHANISM_TERMS: TermList = {
  id: "mechanism",
  label: "Terminal events (mechanisms of death)",
  citations: [
    cite("certificate2003", "Item 32, Part I instruction"),
    cite("hb2023", "Instructions for Certifying Cause of Death, Line a.: Immediate cause, p. 12"),
    cite("hb2023", "Common Problems in Death Certification, p. 32"),
  ],
  terms: [
    t("Cardiac arrest"),
    t("Cardiopulmonary arrest", "cardiorespiratory arrest", "cardio-pulmonary arrest"),
    t("Respiratory arrest"),
    t("Pulmonary arrest"),
    t("Ventricular fibrillation"),
    t("Sudden death"),
  ],
};

/** Terms the handbook says have little value: age is recorded elsewhere on the certificate. */
export const OLD_AGE_TERMS: TermList = {
  id: "old-age",
  label: "Old age and similar terms",
  citations: [
    cite("hb2023", "Common Problems in Death Certification (older decedents), p. 31"),
    cite("problems", "The Elderly"),
  ],
  terms: [t("Senescence"), t("Old age"), t("Infirmity"), t("Advanced age")],
};

/**
 * Organ system failure. The handbook: always report its etiology on the line(s) beneath it.
 * Respiratory failure is named in the NCHS instruction sheet.
 */
export const ORGAN_FAILURE_TERMS: TermList = {
  id: "organ-failure",
  label: "Organ system failure",
  citations: [
    cite("hb2023", "Instructions for Certifying Cause of Death, p. 11"),
    cite("instructionsGeneral", "Item 32, Part I"),
  ],
  terms: [
    t("Congestive heart failure"),
    t("Heart failure", "cardiac failure"),
    t("Hepatic failure", "liver failure"),
    t("Renal failure", "kidney failure"),
    t("Respiratory failure"),
  ],
};

/**
 * Processes that need their etiology reported and must not stand as the underlying cause. From
 * the handbook's list (p. 32) and the NCHS instruction sheet; mechanisms, old age and organ
 * failure live in their own lists above so each gets a targeted message.
 */
export const NONSPECIFIC_TERMS: TermList = {
  id: "nonspecific",
  label: "Processes that need an etiology",
  citations: [
    cite("hb2023", "Common Problems in Death Certification, p. 32"),
    cite("instructionsGeneral", "Common problems in death certification"),
    cite("problems", "Avoid Ambiguity"),
  ],
  terms: [
    t("Abdominal hemorrhage"),
    t("Abscess"),
    t("Acute myocardial infarction"),
    t("Acute respiratory distress syndrome", "adult respiratory distress syndrome"),
    t("Adhesions"),
    t("Altered mental status"),
    t("Anemia", "anaemia"),
    t("Anoxia"),
    t("Anoxic encephalopathy"),
    t("Arrhythmia", "arrythmia"),
    t("Ascites"),
    t("Aspiration"),
    t("Atrial fibrillation"),
    t("Bacteremia"),
    t("Bedridden"),
    t("Biliary obstruction"),
    t("Bowel obstruction"),
    t("Brain injury"),
    t("Brain stem herniation", "brainstem herniation"),
    t("Carcinogenesis"),
    t("Carcinomatosis"),
    t("Cardiac dysrhythmia"),
    t("Cardiomyopathy"),
    t("Cellulitis"),
    t("Cerebellar tonsillar herniation"),
    t("Cerebral edema"),
    t("Cerebrovascular accident"),
    t("Chronic bedridden state"),
    t("Cirrhosis"),
    t("Coagulopathy"),
    t("Compression fracture"),
    t("Convulsions"),
    t("Decubitus ulcers", "decubitus ulcer", "decubiti"),
    t("Dehydration"),
    t("Dementia (when not otherwise specified)", "dementia"),
    t("Diarrhea"),
    t("Disseminated intravascular coagulopathy", "disseminated intravascular coagulation"),
    t("Dysrhythmia"),
    t("End-stage liver disease"),
    t("End-stage renal disease"),
    t("Epidural hematoma"),
    t("Exsanguination"),
    t("Failure to thrive"),
    t("Fracture"),
    t("Gangrene"),
    t("Gastrointestinal hemorrhage", "gastrointestinal bleed", "gastrointestinal bleeding"),
    t("Hemothorax"),
    t("Hepatitis"),
    t("Hepatorenal syndrome"),
    t("Hyperglycemia"),
    t("Hyperkalemia"),
    t("Hyponatremia"),
    t("Hypotension"),
    t("Hypovolemic shock"),
    t("Immunosuppression"),
    t("Increased intracranial pressure"),
    t("Intracranial hemorrhage"),
    t("Malnutrition"),
    t("Metabolic encephalopathy"),
    t("Multiorgan failure", "multi-organ failure", "multiple organ failure"),
    t(
      "Multisystem organ failure",
      "multi-system organ failure",
      "multiple system organ failure",
      "multiple organ dysfunction syndrome",
    ),
    t("Myocardial infarction"),
    t("Necrotizing soft-tissue infection", "necrotizing soft tissue infection"),
    t("Open (or closed) head injury", "open head injury", "closed head injury", "head injury"),
    t("Pancytopenia"),
    t("Paralysis"),
    t("Perforated gallbladder"),
    t("Peritonitis"),
    t("Pleural effusions", "pleural effusion"),
    t("Pneumonia"),
    t("Pulmonary edema"),
    t("Pulmonary embolism", "pulmonary emboli", "pulmonary embolus"),
    t("Pulmonary insufficiency"),
    t("Seizures", "seizure"),
    t("Sepsis"),
    t("Septic shock"),
    t("Shock"),
    t("Starvation"),
    t("Subarachnoid hemorrhage"),
    t("Subdural hematoma"),
    t("Thrombocytopenia"),
    t("Uncal herniation"),
    t("Urinary tract infection"),
    t("Ventricular tachycardia"),
    t("Volume depletion"),
  ],
};

/**
 * Wording that names an injury, poisoning or its circumstances. Not an NCHS list: these are the
 * plain words for the external causes the handbook says are never "Natural" (items 37 to 44).
 */
export const EXTERNAL_CAUSE_TERMS: TermList = {
  id: "external",
  label: "Injury and poisoning wording",
  citations: [
    cite("hb2023", "Item 37, Manner of death, p. 43"),
    cite("hb2023", "Items 38 to 44, Accident or injury, p. 44"),
    cite("mehb2003", "Trauma as a cause of death, p. 20"),
  ],
  terms: [
    t("Injury", "injuries", "trauma", "traumatic", "blunt force", "blunt impact", "blunt trauma"),
    t("Gunshot wound", "gunshot", "gunshot wounds", "firearm", "shotgun"),
    t("Stab wound", "stab wounds", "stabbing", "stabbed", "incised wound"),
    t("Fall", "falls", "fell", "fallen", "falling"),
    t("Drowning", "drowned"),
    t("Hanging"),
    t("Strangulation", "ligature"),
    t("Suffocation", "smothering"),
    t("Overdose", "overdosed"),
    t("Poisoning", "poisoned"),
    t("Motor vehicle", "motor vehicle collision", "motor vehicle crash", "car crash", "collision"),
    t("Struck by", "hit by", "run over"),
    t("Electrocution"),
    t("Carbon monoxide"),
    t("Smoke inhalation"),
    t("Assault", "assaulted", "beaten"),
    t("Self-inflicted", "suicide", "homicide"),
  ],
};

/**
 * Conditions the handbook says may be late effects of an injury or poisoning and should be
 * referred to the medical examiner or coroner regardless of the interval since the injury.
 * `tier: "check"` marks those that are usually natural, where we only ask the question.
 */
export interface ReferralEntry extends TermEntry {
  tier: "refer" | "check";
}

export interface ReferralList extends TermList {
  terms: readonly ReferralEntry[];
}

export const ME_REFERRAL_TERMS: ReferralList = {
  id: "me-referral",
  label: "Conditions that may need medical examiner or coroner referral",
  citations: [
    cite("hb2023", "Common Problems in Death Certification, p. 33"),
    cite("instructionsGeneral", "Common problems in death certification"),
  ],
  terms: [
    { term: "Asphyxia", aliases: ["asphyxiation"], tier: "refer" },
    { term: "Bolus", aliases: ["food bolus"], tier: "refer" },
    { term: "Choking", tier: "refer" },
    {
      term: "Drug or alcohol overdose/drug or alcohol abuse",
      aliases: [
        "drug abuse",
        "alcohol abuse",
        "substance abuse",
        "drug overdose",
        "alcohol overdose",
        "intoxication",
        "toxicity",
      ],
      tier: "refer",
    },
    { term: "Epidural hematoma", tier: "refer" },
    { term: "Exsanguination", tier: "refer" },
    { term: "Fall", tier: "refer" },
    { term: "Fracture", aliases: ["fractures", "fractured"], tier: "refer" },
    { term: "Hip fracture", aliases: ["fractured hip", "fracture of hip"], tier: "refer" },
    { term: "Hyperthermia", tier: "refer" },
    { term: "Hypothermia", tier: "refer" },
    { term: "Open reduction of fracture", aliases: ["open reduction"], tier: "refer" },
    {
      term: "Pulmonary emboli",
      aliases: ["pulmonary embolism", "pulmonary embolus"],
      tier: "check",
    },
    { term: "Seizure disorder", tier: "check" },
    { term: "Sepsis", tier: "check" },
    { term: "Subarachnoid hemorrhage", tier: "check" },
    { term: "Subdural hematoma", tier: "refer" },
    {
      term: "Surgery",
      aliases: ["surgical", "postoperative", "post-operative", "operation", "operative"],
      tier: "refer",
    },
    {
      term: "Thermal burns/chemical burns",
      aliases: ["thermal burns", "chemical burns", "burns", "burn"],
      tier: "refer",
    },
  ],
};

/** Words that signal a complication of medical or surgical care (handbook p. 13). */
export const CARE_COMPLICATION_TERMS: TermList = {
  id: "care-complication",
  label: "Complications of medical or surgical care",
  citations: [
    cite("hb2023", "Instructions for Certifying Cause of Death, Lines b., c., and d., p. 13"),
  ],
  terms: [
    t("Complication of surgery", "complications of surgery", "surgical complication"),
    t("Postoperative", "post-operative", "post operative"),
    t("Iatrogenic"),
    t("Procedure", "procedural"),
    t("Adverse reaction", "adverse effect", "adverse drug reaction"),
  ],
};

/** Broad drug words the handbook asks certifiers to avoid (name each substance instead). */
export const BROAD_DRUG_TERMS: TermList = {
  id: "broad-drug",
  label: "Broad drug terms",
  citations: [cite("hb2023", "Instructions for Certifying Cause of Death, pp. 11 to 12")],
  terms: [
    t("Drug", "drugs"),
    t("Medicine", "medicines", "medication", "medications"),
    t("Multidrug", "multi-drug", "multiple drug", "multiple drugs", "mixed drug", "mixed drugs"),
    t("Polysubstance", "poly-substance"),
    t("Polypharmacy"),
  ],
};

/** Conditions the tobacco item instructions name as examples (handbook p. 42). */
export const TOBACCO_RELATED_TERMS: TermList = {
  id: "tobacco",
  label: "Conditions tobacco use may contribute to",
  citations: [cite("hb2023", "Item 35, Did tobacco use contribute to death?, p. 42")],
  terms: [
    t("Emphysema"),
    t(
      "Lung cancer",
      "carcinoma of lung",
      "carcinoma of the lung",
      "cancer of the lung",
      "cancer of lung",
      "lung carcinoma",
      "bronchogenic carcinoma",
      "non-small cell lung",
      "small cell lung",
    ),
    t(
      "Cancers of the head and neck",
      "head and neck cancer",
      "laryngeal",
      "larynx",
      "oropharyngeal",
      "pharynx",
      "carcinoma of tongue",
    ),
    t("Smoking", "tobacco", "cigarette", "cigarettes"),
  ],
};

/** Qualifiers the handbook explicitly allows when a condition is not confirmed. */
export const ACCEPTED_QUALIFIERS: TermList = {
  id: "qualifiers",
  label: "Accepted qualifiers",
  citations: [
    cite("hb2023", "Instructions for Certifying Cause of Death, p. 11"),
    cite("hb2023", "Doubt and cause of death, p. 14"),
    cite("problems", "Uncertainty"),
  ],
  terms: [t("Probable", "probably"), t("Presumed"), t("Possible")],
};

/** Ways to state that an etiology could not be determined (handbook p. 31 to 33). */
export const UNKNOWN_ETIOLOGY_PATTERN =
  /\b(unknown|undetermined|unspecified|not determined|of uncertain)\b/i;

/**
 * Common abbreviations seen on certificates, with the expansion(s) to write instead. Matching is
 * case-sensitive. `word` marks abbreviations that are also ordinary English words; they are not
 * flagged in text typed entirely in capitals.
 */
export interface Abbreviation {
  abbr: string;
  expansions: readonly string[];
  word?: true;
}

export const ABBREVIATIONS_CITATIONS: readonly Citation[] = [
  cite("certificate2003", "Item 32, Part I instruction"),
  cite("hb2023", "General Instructions for Completing Death Certificates, p. 7"),
  cite("hb2023", "Part I of the cause-of-death section, p. 12"),
];

export const ABBREVIATIONS: readonly Abbreviation[] = [
  { abbr: "AAA", expansions: ["abdominal aortic aneurysm"] },
  { abbr: "AF", expansions: ["atrial fibrillation"] },
  { abbr: "AFib", expansions: ["atrial fibrillation"] },
  { abbr: "AIDS", expansions: ["acquired immunodeficiency syndrome"], word: true },
  { abbr: "AKI", expansions: ["acute kidney injury"] },
  { abbr: "ALS", expansions: ["amyotrophic lateral sclerosis"] },
  { abbr: "AMI", expansions: ["acute myocardial infarction"] },
  { abbr: "AML", expansions: ["acute myeloid leukemia"] },
  { abbr: "ARDS", expansions: ["acute respiratory distress syndrome"] },
  { abbr: "ARF", expansions: ["acute renal failure", "acute respiratory failure"] },
  { abbr: "ASCVD", expansions: ["atherosclerotic cardiovascular disease"] },
  { abbr: "ASHD", expansions: ["atherosclerotic heart disease"] },
  { abbr: "CA", expansions: ["cancer (name the primary site)", "cardiac arrest", "calcium"] },
  { abbr: "CAD", expansions: ["coronary artery disease"] },
  { abbr: "CHF", expansions: ["congestive heart failure"] },
  { abbr: "CKD", expansions: ["chronic kidney disease"] },
  { abbr: "CLL", expansions: ["chronic lymphocytic leukemia"] },
  { abbr: "CML", expansions: ["chronic myeloid leukemia"] },
  { abbr: "CO", expansions: ["carbon monoxide"] },
  { abbr: "COPD", expansions: ["chronic obstructive pulmonary disease"] },
  { abbr: "CVA", expansions: ["cerebrovascular accident (specify hemorrhage or infarction)"] },
  { abbr: "DIC", expansions: ["disseminated intravascular coagulopathy"] },
  { abbr: "DKA", expansions: ["diabetic ketoacidosis"] },
  { abbr: "DM", expansions: ["diabetes mellitus (state the type)"] },
  { abbr: "DVT", expansions: ["deep vein thrombosis"] },
  { abbr: "ESLD", expansions: ["end-stage liver disease"] },
  { abbr: "ESRD", expansions: ["end-stage renal disease"] },
  { abbr: "ETOH", expansions: ["alcohol (ethanol)"] },
  { abbr: "EtOH", expansions: ["alcohol (ethanol)"] },
  { abbr: "GI", expansions: ["gastrointestinal"] },
  { abbr: "GIB", expansions: ["gastrointestinal hemorrhage"] },
  { abbr: "GSW", expansions: ["gunshot wound"] },
  { abbr: "HCC", expansions: ["hepatocellular carcinoma"] },
  { abbr: "HCVD", expansions: ["hypertensive cardiovascular disease"] },
  { abbr: "HIV", expansions: ["human immunodeficiency virus"] },
  { abbr: "HTN", expansions: ["hypertension"] },
  { abbr: "ICH", expansions: ["intracerebral hemorrhage", "intracranial hemorrhage"] },
  { abbr: "IDDM", expansions: ["type 1 diabetes mellitus"] },
  { abbr: "MI", expansions: ["myocardial infarction"] },
  { abbr: "MODS", expansions: ["multiple organ dysfunction syndrome (name the systems)"] },
  { abbr: "MOF", expansions: ["multiple organ failure (name the systems)"] },
  { abbr: "MRSA", expansions: ["methicillin-resistant Staphylococcus aureus"] },
  { abbr: "MS", expansions: ["multiple sclerosis", "mitral stenosis"] },
  { abbr: "MVA", expansions: ["motor vehicle accident (describe the collision)"] },
  { abbr: "MVC", expansions: ["motor vehicle collision"] },
  { abbr: "NASH", expansions: ["nonalcoholic steatohepatitis"] },
  { abbr: "NIDDM", expansions: ["type 2 diabetes mellitus"] },
  { abbr: "NSCLC", expansions: ["non-small cell lung carcinoma"] },
  { abbr: "NSTEMI", expansions: ["non-ST-elevation myocardial infarction"] },
  { abbr: "OD", expansions: ["overdose (name each substance)"] },
  { abbr: "PAD", expansions: ["peripheral arterial disease"], word: true },
  { abbr: "PD", expansions: ["Parkinson disease"] },
  { abbr: "PE", expansions: ["pulmonary embolism"] },
  { abbr: "PEA", expansions: ["pulseless electrical activity (a terminal event)"] },
  { abbr: "PNA", expansions: ["pneumonia"] },
  { abbr: "PVD", expansions: ["peripheral vascular disease"] },
  { abbr: "SAH", expansions: ["subarachnoid hemorrhage"] },
  { abbr: "SBO", expansions: ["small bowel obstruction"] },
  { abbr: "SCLC", expansions: ["small cell lung carcinoma"] },
  { abbr: "SDH", expansions: ["subdural hematoma"] },
  { abbr: "SIDS", expansions: ["sudden infant death syndrome"] },
  { abbr: "STEMI", expansions: ["ST-elevation myocardial infarction"] },
  { abbr: "T2DM", expansions: ["type 2 diabetes mellitus"] },
  { abbr: "TBI", expansions: ["traumatic brain injury"] },
  { abbr: "TIA", expansions: ["transient ischemic attack"] },
  { abbr: "UTI", expansions: ["urinary tract infection"] },
  { abbr: "VF", expansions: ["ventricular fibrillation (a terminal event)"] },
  { abbr: "VFib", expansions: ["ventricular fibrillation (a terminal event)"] },
  { abbr: "VRE", expansions: ["vancomycin-resistant Enterococcus"] },
  { abbr: "VT", expansions: ["ventricular tachycardia"] },
];

/** Capitalised tokens that are accepted names, not abbreviations to expand. */
export const ALLOWED_CAPITALS: readonly string[] = ["COVID-19", "SARS-CoV-2", "ST", "B", "T"];

/** Cancer words used by the neoplasm specificity check (handbook p. 11). */
export const NEOPLASM_WORDS =
  /\b(cancer|carcinoma|adenocarcinoma|malignancy|malignant neoplasm|neoplasm|tumou?r(?! lysis)|sarcoma|lymphoma|leukemia|leukaemia|myeloma|metastatic disease|metastases)\b/i;

/** Words that name a primary site or a site-defining cell type. */
export const NEOPLASM_SITE_WORDS =
  /\b(of (the )?[a-z]+|lung|bronch\w*|breast|colon\w*|rect\w*|colorectal|sigmoid|cecum|caecum|prostat\w*|pancrea\w*|ovar\w*|liver|hepatocellular|stomach|gastric|esophag\w*|oesophag\w*|bladder|urothelial|kidney|renal|brain|glioblastoma|glioma|astrocytoma|skin|melanoma|cervi\w*|uter\w*|endometri\w*|thyroid|bone|osteosarcoma|laryn\w*|tongue|oral|pharyn\w*|oropharyn\w*|nasopharyn\w*|head and neck|bile duct|cholangiocarcinoma|gallbladder|testi\w*|mesothelioma|pleura\w*|thym\w*|adrenal|intestin\w*|duoden\w*|appendi\w*|anal|anus|vulv\w*|penile|sinus|salivary|parotid|primary (site )?unknown|unknown primary)\b/i;

/** Cell-type words for blood cancers (handbook p. 11: give the cell type when known). */
export const HEME_TYPE_WORDS =
  /\b(acute|chronic|myeloid|myelogenous|lymphocytic|lymphoblastic|promyelocytic|hodgkin|non-hodgkin|b-cell|t-cell|follicular|mantle|burkitt|diffuse large|marginal|multiple|plasma cell|hairy cell)\b/i;

export const STROKE_WORDS = /(?<!heat |sun)\b(stroke|cerebrovascular accident)\b/i;
export const STROKE_TYPE_WORDS =
  /\b(hemorrhag\w*|haemorrhag\w*|infarct\w*|isch[a]?emic|embolic|thrombotic|lacunar|bleed\w*)\b/i;

export const DEMENTIA_WORDS = /\bdementia\b/i;
export const DEMENTIA_TYPE_WORDS =
  /\b(alzheimer\w*|vascular|lewy|frontotemporal|parkinson\w*|huntington\w*|mixed|alcohol\w*|multi-infarct|creutzfeldt|human immunodeficiency virus|semantic)\b/i;

export const DIABETES_WORDS = /\bdiabet(es|ic)\b(?! insipidus)/i;
export const DIABETES_TYPE_WORDS =
  /\b(type ?(1|2|i|ii|one|two)|gestational|monogenic|neonatal|maturity[- ]onset|secondary|insulin[- ]dependent|non[- ]?insulin[- ]dependent|cystic fibrosis|steroid[- ]induced|drug[- ]induced|pancreatogenic)\b/i;

/** Infections that should name the organism when known (handbook p. 11). */
export const INFECTION_WORDS =
  /\b(pneumonia|sepsis|septic shock|septicemia|bacteremia|urinary tract infection|cellulitis|abscess|meningitis|endocarditis|osteomyelitis|peritonitis|empyema|encephalitis|pyelonephritis|cholangitis|infection)\b/i;

export const ORGANISM_WORDS =
  /\b(staphylococc\w*|streptococc\w*|pneumococc\w*|enterococc\w*|escherichia|e\.? ?coli|klebsiella|pseudomonas|acinetobacter|proteus|enterobacter\w*|serratia|clostridi\w*|clostridioides|haemophilus|legionella|neisseria|listeria|salmonella|mycobacter\w*|tubercul\w*|candida|aspergill\w*|pneumocystis|cryptococc\w*|influenza|covid-19|sars-cov-2|coronavirus|respiratory syncytial|cytomegalovirus|herpes|varicella|measles|virus|viral|bacterial|fungal|organism|culture[- ]negative|methicillin|vancomycin|aureus)\b/i;

/** Words describing pregnancy in the cause-of-death text (for the checkbox cross-check). */
export const PREGNANCY_WORDS =
  /\b(pregnan\w*|postpartum|post-partum|puerper\w*|obstetric\w*|eclampsia|preeclampsia|pre-eclampsia|ectopic|abortion|miscarriage|placent\w*|amniotic|peripartum|gestation\w*|cesarean|caesarean|hellp)\b/i;

/** Transport words that call for item 44 (handbook p. 47). */
export const TRANSPORT_WORDS =
  /\b(motor vehicle|vehicle|car|truck|motorcycle|bicycle|bicyclist|cyclist|bike|pedestrian|bus|train|aircraft|airplane|plane crash|boat|watercraft|collision|crash|driver|passenger|all-terrain|snowmobile|tractor)\b/i;

export const ALL_TERM_LISTS: readonly TermList[] = [
  MECHANISM_TERMS,
  OLD_AGE_TERMS,
  ORGAN_FAILURE_TERMS,
  NONSPECIFIC_TERMS,
  EXTERNAL_CAUSE_TERMS,
  ME_REFERRAL_TERMS,
  CARE_COMPLICATION_TERMS,
  BROAD_DRUG_TERMS,
  TOBACCO_RELATED_TERMS,
  ACCEPTED_QUALIFIERS,
];
