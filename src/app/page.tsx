import { PageShell } from "@/components/layout/PageShell";
import { Hero } from "@/features/home/Hero";
import {
  BeforeAfterTeaser,
  FinalCta,
  ForWhom,
  HowItWorks,
  PrivacyBand,
  WhatItChecks,
} from "@/features/home/Sections";

export default function HomePage() {
  return (
    <PageShell>
      <Hero />
      <WhatItChecks />
      <HowItWorks />
      <BeforeAfterTeaser />
      <ForWhom />
      <PrivacyBand />
      <FinalCta />
    </PageShell>
  );
}
