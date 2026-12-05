import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { ExamplesGallery } from "@/features/examples/ExamplesGallery";

export const metadata: Metadata = {
  title: "Before and after examples",
  description:
    "Synthetic cause-of-death statements with common problems, and one acceptable rewrite of each, citing NCHS guidance.",
  alternates: { canonical: "/examples" },
};

export default function ExamplesPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Examples"
        title="Before and after"
        lead="Ten synthetic drafts showing common problems NCHS describes, each with one acceptable rewrite and the rule it illustrates. The rewrites show the kind of detail the guidance asks for; in a real case only the certifier's opinion decides the cause."
      />
      <ExamplesGallery />
    </PageShell>
  );
}
