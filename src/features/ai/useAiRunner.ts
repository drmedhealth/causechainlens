"use client";

import { useCallback, useEffect, useRef } from "react";

import { createProvider } from "@/lib/ai";
import { isAbortError, missingKeyError, toErrorInfo } from "@/lib/ai/errors";
import { cleanModelOutput } from "@/lib/ai/prompts";
import { PROVIDER_META } from "@/lib/ai/registry";
import type { ChatMessage } from "@/lib/ai/types";
import { loadApiKey } from "@/lib/crypto/keyStore";
import { useSettingsStore } from "@/stores/settingsStore";
import type { AiRun } from "@/stores/worksheetStore";

export interface RunRequest {
  system: string;
  messages: ChatMessage[];
  sourceText: string;
  update: (patch: Partial<AiRun>) => void;
}

/**
 * Streams a model response into a store slice. The key is decrypted only for the duration of
 * the call and never stored in React state. Deltas are flushed at most once per animation
 * frame so a fast stream doesn't re-render the page hundreds of times a second.
 */
export function useAiRunner() {
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const cancel = useCallback(() => controller.current?.abort(), []);

  const run = useCallback(async ({ system, messages, sourceText, update }: RunRequest) => {
    controller.current?.abort();
    const abort = new AbortController();
    controller.current = abort;
    update({ status: "connecting", text: "", error: null, sourceText });

    let text = "";
    let frame = 0;
    const flush = () => {
      frame = 0;
      update({ status: "streaming", text });
    };

    try {
      const settings = useSettingsStore.getState();
      const id = settings.activeProvider;
      const meta = PROVIDER_META[id];
      const apiKey = meta.requiresKey ? await loadApiKey(id) : null;
      if (meta.requiresKey && !apiKey) throw missingKeyError(id);
      const provider = await createProvider({
        id,
        apiKey,
        model: settings.providers[id].model,
        baseUrl: settings.providers[id].baseUrl,
      });
      for await (const delta of provider.streamText({ system, messages, signal: abort.signal })) {
        text += delta;
        if (!frame) frame = requestAnimationFrame(flush);
      }
      if (frame) cancelAnimationFrame(frame);
      const cleaned = cleanModelOutput(text);
      if (!cleaned) throw new Error("The model returned an empty response. Try again.");
      update({ status: "done", text: cleaned });
    } catch (error) {
      if (frame) cancelAnimationFrame(frame);
      if (isAbortError(error) || abort.signal.aborted) {
        update({ status: "idle", text: "", error: null });
      } else {
        update({ status: "error", error: toErrorInfo(error) });
      }
    } finally {
      if (controller.current === abort) controller.current = null;
    }
  }, []);

  return { run, cancel };
}
