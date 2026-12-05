"use client";

import { useMemo } from "react";

import { evaluate, type Evaluation } from "@/lib/engine/engine";
import { useWorksheetStore } from "@/stores/worksheetStore";

/** Re-runs the deterministic checker whenever the worksheet changes (it is fast and pure). */
export function useEvaluation(): Evaluation {
  const ws = useWorksheetStore((s) => s.ws);
  return useMemo(() => evaluate(ws), [ws]);
}
