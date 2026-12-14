/**
 * A small divider inspired by Igbo uli line-work: a central diamond flanked by
 * dotted strokes. Both families are Igbo (Anambra and Ebonyi), so this is a
 * quiet cultural nod rather than heavy decoration.
 */
export function Ornament({ className = "", tone = "gold" }: { className?: string; tone?: "gold" | "ivory" }) {
  const color = tone === "gold" ? "var(--color-gold-500)" : "var(--color-gold-300)";
  return (
    <svg
      viewBox="0 0 240 24"
      className={`h-5 w-48 ${className}`}
      fill="none"
      stroke={color}
      strokeWidth="1"
      aria-hidden="true"
    >
      <path d="M4 12h76" strokeDasharray="1 5" strokeLinecap="round" />
      <path d="M86 12c8 0 10-7 18-7M86 12c8 0 10 7 18 7" />
      <path d="M120 3l9 9-9 9-9-9z" />
      <circle cx="120" cy="12" r="1.6" fill={color} stroke="none" />
      <path d="M154 12c-8 0-10-7-18-7M154 12c-8 0-10 7-18 7" />
      <path d="M160 12h76" strokeDasharray="1 5" strokeLinecap="round" />
    </svg>
  );
}
