"use client";

import { ShieldCheck } from "lucide-react";
import { useSyncExternalStore } from "react";

import { AFFILIATION_NOTICE } from "@/lib/config/site";

export const NOTICE_STORAGE_KEY = "causechainlens.notice.v1";
const EVENT = "causechainlens:notice";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readDismissed(): boolean {
  try {
    return localStorage.getItem(NOTICE_STORAGE_KEY) === "dismissed";
  } catch {
    return false;
  }
}

/**
 * First-visit notice: decision support for qualified certifiers, not a replacement for their
 * judgement or the official guidance. Remembered in localStorage once dismissed (a preference,
 * never worksheet content).
 */
export function FirstVisitNotice() {
  // Server render and the first client render both treat it as dismissed, so nothing flashes.
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
  if (dismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="first-visit-title"
      className="no-print fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-md border border-t-4 border-rule border-t-primary bg-surface p-5 text-ink sm:inset-x-6 sm:bottom-6"
      data-testid="first-visit-notice"
    >
      <div className="flex gap-4">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded border border-rule text-primary sm:inline-flex">
          <ShieldCheck aria-hidden className="size-6" />
        </span>
        <div className="min-w-0 space-y-2 text-sm leading-relaxed">
          <h2 id="first-visit-title" className="text-lg">
            Decision support for qualified certifiers
          </h2>
          <p>
            CauseChainLens checks a draft cause-of-death statement against published NCHS guidance.
            It does not determine the cause or manner of death and does not replace your judgement,
            your state&apos;s rules or the official handbooks. The certifier is legally responsible
            for the certificate.
          </p>
          <p className="text-muted">
            {AFFILIATION_NOTICE} Do not enter names, dates or other identifiers.
          </p>
          <button
            type="button"
            className="btn-primary mt-1 btn-sm"
            onClick={() => {
              try {
                localStorage.setItem(NOTICE_STORAGE_KEY, "dismissed");
              } catch {
                // Private mode: the notice simply shows again next time.
              }
              window.dispatchEvent(new Event(EVENT));
            }}
          >
            I understand
          </button>
        </div>
      </div>
    </div>
  );
}
