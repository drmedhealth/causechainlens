import type { Metadata } from "next";

import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { WorksheetView } from "@/features/worksheet/WorksheetView";
import { AFFILIATION_NOTICE } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Worksheet",
  description:
    "Draft Part I, Part II, manner and the checkboxes of the cause-of-death section and check them against NCHS guidance.",
  alternates: { canonical: "/worksheet" },
};

export default function WorksheetPage() {
  return (
    <PageShell>
      <PageHeader
        eyebrow="Worksheet"
        title="Cause-of-death worksheet"
        lead={`Laid out like items 31 to 44 of the U.S. Standard Certificate of Death. Findings update as you type and stay in this tab. The certifier decides the cause and manner of death. ${AFFILIATION_NOTICE}`}
      />
      <WorksheetView />
    </PageShell>
  );
}
