import { BRAND } from "@/lib/config/site";

/**
 * The CauseChainLens mark: three linked nodes of a causal chain, the lowest (the underlying
 * cause) in antique gold.
 */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="6" fill="rgb(var(--c-primary))" />
      <path
        d="M12 11 L20 20 L28 29"
        stroke="rgb(var(--c-surface))"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="12" cy="11" r="4.6" fill="rgb(var(--c-surface))" />
      <circle cx="20" cy="20" r="4.6" fill="rgb(var(--c-surface))" />
      <circle cx="28" cy="29" r="5.4" fill="rgb(var(--c-sun))" />
      <circle cx="28" cy="29" r="2" fill="rgb(var(--c-navy))" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      {!compact && (
        <span className="font-display text-[20px] font-semibold tracking-[-0.01em] text-ink">
          CauseChain<span className="text-primary">Lens</span>
          <span className="sr-only"> ({BRAND.tagline})</span>
        </span>
      )}
    </span>
  );
}
