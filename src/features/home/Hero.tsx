"use client";

import { motion } from "framer-motion";
import { ArrowRight, BookOpenCheck, KeyRound, Lock, ScrollText } from "lucide-react";
import Link from "next/link";

import { EASE } from "@/components/motion/Motion";
import { RULES } from "@/data/rules";
import { HeroVisual } from "@/features/hero/HeroVisual";

/** Slow, restrained fades only: no movement, no bounce. */
const fade = (delay: number) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 1.1, delay, ease: EASE },
});

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-navy-deep text-on-navy"
    >
      <div className="container-page relative grid items-center gap-10 pt-12 pb-16 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-24">
        <div>
          <motion.p {...fade(0)} className="eyebrow border-sun text-sun">
            For certifiers · Open source · No sign-up
          </motion.p>
          <motion.h1
            id="hero-title"
            {...fade(0.15)}
            className="mt-6 font-display text-[2.5rem] leading-[1.08] font-medium text-on-navy sm:text-6xl lg:text-[4rem]"
          >
            A clearer chain, <br className="hidden sm:block" />
            down to the <em className="text-sun not-italic sm:italic">underlying cause.</em>
          </motion.h1>
          <motion.p
            {...fade(0.45)}
            className="mt-6 max-w-xl text-lg leading-relaxed text-on-navy/80"
          >
            Draft the cause-of-death section of the U.S. Standard Certificate of Death and check it
            against {RULES.length} rules drawn from NCHS guidance: terminal events, vague terms,
            abbreviations, intervals, manner and referral, and the checkboxes. Every finding cites
            its source. You remain the certifier.
          </motion.p>
          <motion.div {...fade(0.6)} className="mt-8 flex flex-wrap gap-3">
            <Link href="/worksheet" className="btn-sun btn-lg">
              Open the worksheet <ArrowRight aria-hidden className="size-5" />
            </Link>
            <Link href="/examples" className="btn-on-navy btn-lg">
              <ScrollText aria-hidden className="size-5" /> Before and after
            </Link>
          </motion.div>
          <ul className="mt-10 grid max-w-xl gap-2.5 border-t border-on-navy/20 pt-6 text-sm text-on-navy/80 sm:grid-cols-2">
            {[
              { icon: BookOpenCheck, text: "Cited to the NCHS handbooks" },
              { icon: Lock, text: "No names, dates or identifiers" },
              { icon: ScrollText, text: "Copy as text or print the section" },
              { icon: KeyRound, text: "Optional AI wording help, your key" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5">
                <Icon aria-hidden className="size-4 shrink-0 text-sun" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <motion.div {...fade(0.3)}>
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}
