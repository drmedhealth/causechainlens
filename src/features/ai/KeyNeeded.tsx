import { ArrowRight, KeyRound } from "lucide-react";
import Link from "next/link";

/**
 * Shown only while the active provider has no key. The explanation cannot run without one, so
 * this reads at a glance: a gold-ruled note with a "Step 1" heading and one primary action.
 */
export function KeyNeededCard() {
  return (
    <div
      role="note"
      aria-labelledby="key-needed-title"
      data-testid="key-needed"
      className="rounded-md border border-l-4 border-sun bg-sun-soft p-5 text-ink sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded border border-rule bg-surface text-primary">
            <KeyRound aria-hidden className="size-6" />
          </span>
          <div className="min-w-0">
            <h3 id="key-needed-title" className="text-xl text-ink sm:text-2xl">
              Step 1: Add your AI key
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              The optional explanation needs your own key. The checker, examples, copy and print all
              work without one. Keys are encrypted on this device and sent only to the provider you
              pick.
            </p>
          </div>
        </div>
        <Link
          href="/settings"
          className="btn-primary w-full shrink-0 sm:w-auto"
          data-testid="add-key"
        >
          <KeyRound aria-hidden className="size-5" /> Add key
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
    </div>
  );
}

/** Small header badge so the missing key is visible even when the card is scrolled away. */
export function KeyNeededBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-pop px-2 py-0.5 text-xs font-semibold text-pop-on">
      <KeyRound aria-hidden className="size-3.5" /> Key needed
    </span>
  );
}

/** Says why the run button is disabled; the button points here with aria-describedby. */
export function KeyNeededHint({ id }: { id: string }) {
  return (
    <p id={id} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
      <KeyRound aria-hidden className="size-4 text-pop-ink" />
      <Link href="/settings" className="font-semibold underline underline-offset-2">
        Add an AI key first
      </Link>
    </p>
  );
}
