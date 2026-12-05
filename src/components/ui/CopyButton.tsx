"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** Copies text to the clipboard and confirms with a visible, announced label. */
export function CopyButton({
  value,
  label,
  text = "Copy",
}: {
  value: string;
  label: string;
  /** Visible button text before copying. */
  text?: string;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn-outline btn-sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      aria-label={copied ? `${label} copied` : text === "Copy" ? `Copy ${label}` : text}
    >
      {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
      <span aria-live="polite">{copied ? "Copied" : text}</span>
    </button>
  );
}
