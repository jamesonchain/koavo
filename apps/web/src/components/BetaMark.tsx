/**
 * Marks a skill or a feature that works but has not been measured.
 *
 * A word, not just a colour, and it carries its reason, so "beta" means
 * something a reader can check rather than a disclaimer.
 */
export function BetaMark({ why, className = "" }: { why?: string; className?: string }) {
  return (
    <span
      title={why}
      className={`inline-flex items-center rounded-full border border-again bg-again-soft px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-again ${className}`}
    >
      Beta
    </span>
  );
}

