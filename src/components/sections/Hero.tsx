"use client";

import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { wedding } from "@/content/wedding";
import { heroSlides } from "@/content/photos";
import { formatLongDate } from "@/lib/format";
import { Countdown } from "../Countdown";

const SLIDE_MS = 6500;

export function Hero() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % heroSlides.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [reduce]);

  const slide = heroSlides[index]!;

  return (
    <section id="top" className="relative min-h-svh overflow-hidden bg-wine-900 text-ivory lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Photography: full-bleed on mobile, right column on desktop */}
      <div className="absolute inset-0 lg:relative lg:order-2 lg:min-h-svh">
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.src}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          >
            <Image
              src={slide.src}
              {...blurProps(slide.src)}
              alt={slide.alt}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover object-[50%_25%]"
              style={reduce ? undefined : { animation: `kenburns ${SLIDE_MS + 1600}ms ease-out both` }}
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-linear-to-t from-wine-950/95 via-wine-950/45 to-wine-950/20 lg:bg-linear-to-r lg:from-wine-900/50 lg:via-transparent lg:to-transparent" />

        <div className="absolute right-5 bottom-6 z-10 hidden gap-2 lg:flex" role="tablist" aria-label="Choose photo">
          {heroSlides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1}`}
              onClick={() => setIndex(i)}
              className="flex h-8 items-center"
            >
              <span className={`block h-px transition-all duration-500 ${i === index ? "w-10 bg-gold-300" : "w-5 bg-ivory/50"}`} />
            </button>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="relative z-10 flex min-h-svh flex-col justify-end px-6 pt-28 pb-14 sm:px-10 lg:order-1 lg:justify-center lg:px-16 xl:px-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow text-gold-300">Together with their families</p>

          <h1 className="mt-6">
            <span className="display block text-[clamp(3.75rem,12vw,8.5rem)]">{wedding.couple.first.name}</span>
            <span className="ml-[0.1em] block font-display text-[clamp(2.25rem,6vw,4rem)] leading-none italic text-gold-400">
              &amp;
            </span>
            <span className="display block text-[clamp(3.75rem,12vw,8.5rem)]">{wedding.couple.second.name}</span>
          </h1>

          <p className="mt-8 max-w-md font-display text-xl leading-snug italic text-ivory/85 sm:text-2xl">
            {wedding.tagline}. Join us as we begin forever.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tracking-[0.18em] text-ivory/80 uppercase">
            <time dateTime={wedding.weddingDate}>{formatLongDate(wedding.weddingDate)}</time>
            <span className="text-gold-400" aria-hidden="true">✦</span>
            <span>{wedding.locationLine}</span>
          </div>

          <div className="mt-10">
            <Countdown />
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href="#rsvp" className="btn-gold">
              Celebrate with us
            </a>
            <a href="#story" className="btn-outline text-ivory">
              Explore our story
            </a>
          </div>
        </motion.div>

        <a
          href="#invitation"
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ivory/60 transition hover:text-ivory lg:flex"
          aria-label="Scroll to invitation"
        >
          <ArrowDown className="size-4 animate-bounce" strokeWidth={1.25} />
        </a>
      </div>
    </section>
  );
}
