import type { Metadata } from "next";

import { PageShell } from "@/components/layout/PageShell";
import { PrintView } from "@/features/print/PrintView";

export const metadata: Metadata = {
  title: "Print view",
  description: "A print-friendly page laid out like the cause-of-death section, with findings.",
  alternates: { canonical: "/print" },
  robots: { index: false, follow: true },
};

export default function PrintPage() {
  return (
    <PageShell>
      <PrintView />
    </PageShell>
  );
}
