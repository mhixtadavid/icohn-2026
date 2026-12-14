"use client";

import { AnimatePresence, motion } from "motion/react";
import { useNow } from "@/lib/use-now";
import { weddingPhase } from "@/lib/wedding-phase";

const pad = (n: number) => n.toString().padStart(2, "0");

export function Countdown({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const now = useNow();
  const text = tone === "dark" ? "text-ivory" : "text-wine-900";
  const sub = tone === "dark" ? "text-gold-300" : "text-gold-600";

  if (now === null) {
    // Same footprint as the real countdown, so nothing jumps on hydration.
    return <div className="h-[4.75rem]" aria-hidden="true" />;
  }

  const phase = weddingPhase(now);

  if (phase.kind === "today") {
    return (
      <div className={`${text}`} role="status">
        <p className="display text-4xl italic sm:text-5xl">
          {phase.started ? "We're getting married!" : "Today is the day"}
        </p>
        <p className={`eyebrow mt-3 ${sub}`}>
          {phase.started ? "Thank you for celebrating with us" : "We can't wait to see you"}
        </p>
      </div>
    );
  }

  if (phase.kind === "married") {
    return (
      <div className={text} role="status">
        <p className="display text-4xl italic sm:text-5xl">Just married</p>
        <p className={`eyebrow mt-3 ${sub}`}>
          {phase.daysSince <= 1 ? "Thank you for celebrating with us" : "Thank you for being part of our story"}
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: phase.days.toString() },
    { label: "Hours", value: pad(phase.hours) },
    { label: "Minutes", value: pad(phase.minutes) },
    { label: "Seconds", value: pad(phase.seconds) },
  ];

  return (
    <div
      className={`flex items-start gap-5 sm:gap-8 ${text}`}
      role="timer"
      aria-label={`${phase.days} days, ${phase.hours} hours and ${phase.minutes} minutes until the wedding`}
    >
      {units.map((u, i) => (
        <div key={u.label} className="flex items-start gap-5 sm:gap-8">
          <div className="text-center">
            <div className="relative h-12 overflow-hidden sm:h-14">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={u.value}
                  className="display block text-5xl tabular-nums sm:text-6xl"
                  initial={{ y: "-60%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "60%", opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden="true"
                >
                  {u.value}
                </motion.span>
              </AnimatePresence>
            </div>
            <span className={`eyebrow mt-2 block text-[0.6rem] ${sub}`}>{u.label}</span>
          </div>
          {i < units.length - 1 && <span className={`display mt-1 text-3xl ${sub} opacity-60`} aria-hidden="true">·</span>}
        </div>
      ))}
    </div>
  );
}
