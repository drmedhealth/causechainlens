import { CircleAlert, Lightbulb, OctagonX } from "lucide-react";

import type { Severity } from "@/data/rules";
import { cn } from "@/lib/utils/cn";

/**
 * Findings use the semantic colours (danger, warn, info), never the brand violet or gold, and
 * always pair the colour with an icon and a word so severity is never colour-only.
 */
export const SEVERITY_META: Readonly<
  Record<
    Severity,
    {
      label: string;
      plural: string;
      icon: typeof OctagonX;
      badge: string;
      box: string;
      edge: string;
      text: string;
    }
  >
> = {
  error: {
    label: "Error",
    plural: "errors",
    icon: OctagonX,
    badge: "bg-danger-soft text-danger border-danger/40",
    box: "border-danger/35",
    edge: "border-danger",
    text: "text-danger",
  },
  warning: {
    label: "Warning",
    plural: "warnings",
    icon: CircleAlert,
    badge: "bg-warn-soft text-warn border-warn/40",
    box: "border-warn/35",
    edge: "border-warn",
    text: "text-warn",
  },
  suggestion: {
    label: "Suggestion",
    plural: "suggestions",
    icon: Lightbulb,
    badge: "bg-info-soft text-info border-info/40",
    box: "border-info/30",
    edge: "border-info",
    text: "text-info",
  },
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const meta = SEVERITY_META[severity];
  const Icon = meta.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase",
        meta.badge,
        className,
      )}
    >
      <Icon aria-hidden className="size-3" />
      {meta.label}
    </span>
  );
}
