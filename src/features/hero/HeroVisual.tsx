"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BookOpenCheck, Link2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";

import { EASE } from "@/components/motion/Motion";
import { useSettingsStore } from "@/stores/settingsStore";

import { StaticChain } from "./StaticChain";

// three.js stays out of the first-load bundle; the flat chain shows until it arrives.
const ChainScene = dynamic(() => import("./ChainScene"), {
  ssr: false,
  loading: () => <StaticChain />,
});

let webglCache: boolean | null = null;
function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement("canvas");
    webglCache = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webglCache = false;
  }
  return webglCache;
}
const noop = () => () => {};

/** Labels fade in once and then stay still: no bobbing on a subject this serious. */
function Label({
  className,
  delay,
  children,
}: {
  className: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.1, delay, ease: EASE }}
      className={`absolute ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function HeroVisual() {
  const reduce = useReducedMotion();
  const quality = useSettingsStore((s) => s.sceneQuality);
  const webgl = useSyncExternalStore(noop, hasWebGL, () => false);
  const use3d = webgl && quality !== "off";

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[500px]" aria-hidden="true">
      <div className="absolute inset-[7%] rounded-md bg-navy" />
      <div className="absolute inset-0 rounded-md border border-on-navy/20" />
      <div className="absolute inset-0">
        {use3d ? <ChainScene animate={!reduce} /> : <StaticChain />}
      </div>

      <Label className="top-[6%] left-0 sm:-left-2" delay={0.6}>
        <div className="rounded border border-line bg-surface px-3 py-2 text-ink">
          <p className="font-mono text-[11px] font-semibold text-muted">a. Immediate cause</p>
          <p className="text-[13px] font-semibold">Acute myocardial infarction</p>
        </div>
      </Label>
      <Label className="right-0 bottom-[4%] sm:-right-2" delay={0.9}>
        <div className="max-w-[230px] rounded bg-sun px-3 py-2 text-sun-ink">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
            <Link2 className="size-3.5" /> Underlying cause · lowest line
          </p>
          <p className="text-[13px] font-semibold">Atherosclerotic coronary artery disease</p>
        </div>
      </Label>
      <Label className="top-[44%] -right-1 hidden sm:block" delay={1.15}>
        <div className="flex items-center gap-2 rounded bg-navy-deep px-3 py-1.5 text-[12px] font-medium text-on-navy ring-1 ring-on-navy/30">
          <BookOpenCheck className="size-4 text-sun" /> Every finding cited
        </div>
      </Label>
    </div>
  );
}
