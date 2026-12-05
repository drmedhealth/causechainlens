import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { AFFILIATION_NOTICE, CLINICIAN_NOTICE, SITE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Terms of use for CauseChainLens, an open-source helper for completing the cause-of-death section of a death certificate.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PageShell>
      <PageHeader eyebrow="Terms" title="Terms of use" lead={CLINICIAN_NOTICE} />
      <div className="container-page py-14">
        <article className="prose-page">
          <h2>What CauseChainLens does</h2>
          <p>
            {SITE.name} compares a draft of the cause-of-death section with published NCHS guidance
            and shows findings with citations. It is an educational and quality aid. It does not
            determine the cause or manner of death, does not assign ICD-10 codes, is not a medical
            device, and is not an official form or reporting system.
          </p>
          <p>{AFFILIATION_NOTICE}</p>

          <h2>Your responsibilities</h2>
          <ul>
            <li>
              The certifier is legally responsible for the cause and manner of death and for
              everything entered on the certificate. Use your own medical judgement and the
              information available to you.
            </li>
            <li>
              Follow your state&apos;s requirements, its electronic death registration system and
              its medical examiner or coroner referral rules. They can differ from the national
              guidance used here.
            </li>
            <li>
              The findings can miss problems and can flag things that are acceptable in context.
              Treat them as prompts to review, not as rulings.
            </li>
            <li>
              Do not enter decedent identifiers. If you use the optional AI explanation, your use of
              that provider is governed by your agreement with them, including any costs.
            </li>
          </ul>

          <h2>Open source licence</h2>
          <p>
            The software is released under the MIT License and provided &ldquo;as is&rdquo;, without
            warranty of any kind. In no event shall the authors be liable for any claim, damages or
            other liability arising from its use. See the{" "}
            <a href={`${SITE.repoUrl}/blob/main/LICENSE`} target="_blank" rel="noreferrer">
              LICENSE
            </a>{" "}
            file.
          </p>

          <h2>Changes</h2>
          <p>
            These terms may change as the project evolves. Changes are recorded in the repository.
          </p>
          <p className="text-sm text-muted">Last updated 5 December 2026.</p>
        </article>
      </div>
    </PageShell>
  );
}
