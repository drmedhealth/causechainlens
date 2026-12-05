/**
 * Brand and URLs live here and only here, so the project can be renamed or moved to a new
 * domain by editing one file (plus `render.yaml` and the README).
 */
export const BRAND = {
  name: "CauseChainLens",
  /** Short tagline used in titles and the hero. */
  tagline: "Cause-of-death statements, checked against NCHS guidance",
  developer: "Dr. Nilesh Panchal",
} as const;

export const REPO_URL = "https://github.com/drmedhealth/causechainlens";
/** Production domain. Override with NEXT_PUBLIC_SITE_URL. */
export const DEFAULT_SITE_URL = "https://causechainlens.com";

const LOCAL_HOST = /^https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i;

/**
 * Public site URL for canonical links, OpenGraph, sitemap and robots. `NEXT_PUBLIC_SITE_URL`
 * overrides the default, except that a production build never points metadata at localhost.
 */
export function resolveSiteUrl(envUrl: string | undefined, nodeEnv: string | undefined): string {
  const candidate = envUrl?.trim();
  if (!candidate) return DEFAULT_SITE_URL;
  if (nodeEnv === "production" && LOCAL_HOST.test(candidate)) return DEFAULT_SITE_URL;
  return candidate.replace(/\/+$/, "");
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL, process.env.NODE_ENV);

export const SITE = {
  name: BRAND.name,
  title: `${BRAND.name}: check a cause-of-death statement against NCHS guidance`,
  description:
    "Open-source helper for physicians, medical examiners and coroners completing the cause-of-death section of the U.S. Standard Certificate of Death. Checks the causal chain, terms, manner and checkboxes against NCHS guidance with cited findings. Bring your own AI key for optional wording help.",
  url: SITE_URL,
  repoUrl: REPO_URL,
  issuesUrl: `${REPO_URL}/issues`,
  newIssueUrl: `${REPO_URL}/issues/new/choose`,
  developer: BRAND.developer,
} as const;

/** The one-line safety notice shown wherever findings or AI output appear. */
export const CLINICIAN_NOTICE =
  "For certifiers. The certifier decides the cause and manner of death and is legally responsible. CauseChainLens checks wording against NCHS guidance; it never determines a cause.";

/** Shown beside the notice: we are not the agency whose guidance we use. */
export const AFFILIATION_NOTICE =
  "Not affiliated with or endorsed by the CDC or the National Center for Health Statistics (NCHS). State forms and requirements vary.";
