import type { ReactNode } from "react";
import { Ornament } from "./Ornament";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  children,
  tone = "light",
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  tone?: "light" | "dark";
  align?: "center" | "left";
}) {
  const dark = tone === "dark";
  return (
    <Reveal className={`mx-auto max-w-2xl ${align === "center" ? "text-center" : "text-left"}`}>
      <p className={`eyebrow ${dark ? "text-gold-300" : "text-gold-600"}`}>{eyebrow}</p>
      <h2 className={`display mt-4 text-5xl sm:text-6xl ${dark ? "text-ivory" : "text-wine-900"}`}>{title}</h2>
      <Ornament className={`mt-6 ${align === "center" ? "mx-auto" : ""}`} tone={dark ? "ivory" : "gold"} />
      {children && (
        <div className={`mt-6 text-base leading-relaxed sm:text-lg ${dark ? "text-ivory/75" : "text-ink-soft"}`}>
          {children}
        </div>
      )}
    </Reveal>
  );
}
