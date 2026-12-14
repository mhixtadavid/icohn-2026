"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { wedding } from "@/content/wedding";
import { formatLongDate } from "@/lib/format";
import { Ornament } from "./ui/Ornament";

const KEY = "wedding-intro-seen";

/**
 * Inline script for <head>: marks returning visitors before first paint so
 * the gate never flashes for them.
 */
export const introGateScript = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.dataset.introSeen="1"}catch(e){}`;

export function IntroGate() {
  const [dismissed, setDismissed] = useState(false);
  // Set by introGateScript before hydration; the server always renders the gate.
  const seenBefore = useSyncExternalStore(
    () => () => {},
    () => Boolean(document.documentElement.dataset.introSeen),
    () => false,
  );
  const open = !dismissed && !seenBefore;

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const enter = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    setDismissed(true);
    window.dispatchEvent(new Event("wedding:entered"));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="gate"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gate-title"
          className="intro-gate fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-wine-900 px-6 text-center text-ivory"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 50%, var(--color-gold-300) 1px, transparent 1.5px)",
              backgroundSize: "22px 22px",
            }}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-5 border border-gold-500/30 sm:inset-8" aria-hidden="true" />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-xl"
          >
            <div className="mx-auto flex size-20 items-center justify-center rounded-full border border-gold-400/60">
              <span className="font-display text-2xl italic text-gold-300">{wedding.couple.monogram}</span>
            </div>
            <p className="eyebrow mt-10 text-gold-300">Welcome to our wedding</p>
            <h1 id="gate-title" className="display mt-6 text-[clamp(2.75rem,11vw,4.5rem)]">
              <span className="inline-block">{wedding.couple.first.name}</span>
              <span className="mx-3 font-display text-[0.6em] italic text-gold-400">&amp;</span>
              <span className="inline-block">{wedding.couple.second.name}</span>
            </h1>
            <Ornament className="mx-auto mt-8" tone="ivory" />
            <p className="mt-6 font-display text-xl italic text-ivory/80">{wedding.tagline}</p>
            <p className="eyebrow mt-3 text-ivory/60">{formatLongDate(wedding.weddingDate)}</p>
            <button type="button" onClick={enter} className="btn-gold mt-12" autoFocus>
              Open invitation
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
