import { create } from "zustand";

import type { ErrorInfo } from "@/lib/ai/errors";
import {
  WorksheetSchema,
  clampAge,
  emptyWorksheet,
  type CauseLine,
  type LineKey,
  type Worksheet,
} from "@/lib/worksheet/types";

export type RunStatus = "idle" | "connecting" | "streaming" | "done" | "error";

export interface AiRun {
  status: RunStatus;
  text: string;
  error: ErrorInfo | null;
  sourceText: string;
}

const idleRun = (): AiRun => ({ status: "idle", text: "", error: null, sourceText: "" });

/** sessionStorage key used only when the user turns on "Keep this session". */
export const SESSION_KEY = "causechainlens.session.v1";

type TopField = Exclude<keyof Worksheet, "partI" | "injury" | "ageYears">;

export interface WorksheetState {
  ws: Worksheet;
  /** Off by default: entries live in this tab's memory only. */
  keepSession: boolean;
  /** Which example (if any) was last loaded, for the UI label. */
  loadedExample: string | null;
  explanation: AiRun;

  setLine: (key: LineKey, patch: Partial<CauseLine>) => void;
  setField: <K extends TopField>(key: K, value: Worksheet[K]) => void;
  setAge: (value: number | null) => void;
  setInjury: (patch: Partial<Worksheet["injury"]>) => void;
  load: (ws: Worksheet, exampleId?: string | null) => void;
  reset: () => void;
  setKeepSession: (value: boolean) => void;
  restoreSession: () => void;
  updateExplanation: (patch: Partial<AiRun>) => void;
}

function writeSession(state: Pick<WorksheetState, "keepSession" | "ws">) {
  if (typeof sessionStorage === "undefined") return;
  try {
    if (state.keepSession) sessionStorage.setItem(SESSION_KEY, JSON.stringify(state.ws));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage full or blocked: the worksheet still works in memory.
  }
}

/**
 * The worksheet lives in memory. Nothing is written anywhere unless "Keep this session" is on,
 * and then only to sessionStorage, which the browser clears when the tab closes.
 */
export const useWorksheetStore = create<WorksheetState>()((set, get) => {
  const commit = (ws: Worksheet, extra: Partial<WorksheetState> = {}) => {
    // Any edit makes a previous AI explanation stale.
    set({ ws, explanation: idleRun(), ...extra });
    writeSession({ keepSession: get().keepSession, ws });
  };
  return {
    ws: emptyWorksheet(),
    keepSession: false,
    loadedExample: null,
    explanation: idleRun(),

    setLine: (key, patch) => {
      const ws = get().ws;
      commit({ ...ws, partI: { ...ws.partI, [key]: { ...ws.partI[key], ...patch } } });
    },
    setField: (key, value) => commit({ ...get().ws, [key]: value }),
    setAge: (value) => commit({ ...get().ws, ageYears: clampAge(value) }),
    setInjury: (patch) => {
      const ws = get().ws;
      commit({ ...ws, injury: { ...ws.injury, ...patch } });
    },
    load: (ws, exampleId = null) => commit(structuredClone(ws), { loadedExample: exampleId }),
    reset: () => commit(emptyWorksheet(), { loadedExample: null }),
    setKeepSession: (value) => {
      set({ keepSession: value });
      writeSession({ keepSession: value, ws: get().ws });
    },
    restoreSession: () => {
      if (typeof sessionStorage === "undefined") return;
      try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) return;
        const parsed = WorksheetSchema.safeParse(JSON.parse(raw));
        if (parsed.success) set({ ws: parsed.data, keepSession: true });
        else sessionStorage.removeItem(SESSION_KEY);
      } catch {
        // Corrupt entry: ignore it.
      }
    },
    updateExplanation: (patch) => set((s) => ({ explanation: { ...s.explanation, ...patch } })),
  };
});
