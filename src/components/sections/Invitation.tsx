"use client";

import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import { useState } from "react";
import { wedding } from "@/content/wedding";
import { invitationCard } from "@/content/photos";
import { formatLongDate, formatTime } from "@/lib/format";
import { Ornament } from "../ui/Ornament";
import { Reveal } from "../ui/Reveal";
import { Lightbox } from "../Lightbox";

/** The formal invitation, in the families' own words from the printed card. */
export function Invitation() {
  const [open, setOpen] = useState<number | null>(null);
  const [famA, famB] = wedding.families;

  return (
    <section id="invitation" className="grain bg-paper px-6 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.2fr_1fr]">
        <Reveal className="text-center lg:text-left">
          <p className="eyebrow text-gold-600">The Families of</p>
          <div className="mt-8 space-y-6 font-display text-2xl leading-snug text-wine-900 sm:text-3xl">
            {famA && (
              <p>
                {famA.parents}
                <span className="mt-1 block text-base text-ink-soft italic sm:text-lg">{famA.origin}</span>
              </p>
            )}
            <p className="text-gold-500 italic" aria-hidden="true">&amp;</p>
            {famB && (
              <p>
                {famB.parents}
                <span className="mt-1 block text-base text-ink-soft italic sm:text-lg">{famB.origin}</span>
              </p>
            )}
          </div>
          <Ornament className="mx-auto mt-10 lg:mx-0" />
          <p className="eyebrow mt-8 leading-loose text-ink-soft">
            Cordially invite you to the solemnization
            <br className="hidden sm:block" /> of holy matrimony of their children
          </p>
          <p className="display mt-6 text-5xl text-wine-800 sm:text-6xl">
            <span className="italic">{wedding.couple.first.fullName}</span>
            <span className="mx-3 text-3xl text-gold-500 italic">and</span>
            <span className="italic">{wedding.couple.second.fullName}</span>
          </p>
          <p className="mt-8 text-sm tracking-[0.18em] text-ink-soft uppercase">
            {formatLongDate(wedding.weddingDate)} · {formatTime(wedding.weddingDate)} prompt
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mx-auto w-full max-w-sm">
          <button
            type="button"
            onClick={() => setOpen(0)}
            className="group relative block w-full rotate-[1.5deg] bg-ivory p-3 shadow-[0_30px_60px_-20px_rgb(62_15_27/0.35)] transition duration-700 ease-(--ease-silk) hover:rotate-0"
            aria-label="View the original invitation card"
          >
            <Image
              src={invitationCard.src}
              {...blurProps(invitationCard.src)}
              alt={invitationCard.alt}
              width={invitationCard.width}
              height={invitationCard.height}
              sizes="(min-width: 1024px) 24rem, 90vw"
              className="h-auto w-full"
            />
            <span className="eyebrow absolute inset-x-0 -bottom-10 text-center text-[0.62rem] text-gold-600 opacity-80 group-hover:opacity-100">
              View invitation card
            </span>
          </button>
          {/* The printed card says 10:00 AM; the time has since changed. */}
          <p className="mt-14 border border-wine-700/30 bg-wine-700/5 px-4 py-3 text-center text-sm text-wine-900">
            <strong className="font-medium">Please note:</strong> the ceremony now starts at{" "}
            <strong className="font-medium">{formatTime(wedding.weddingDate)}</strong>, not the time on the card.
          </p>
        </Reveal>
      </div>
      <Lightbox photos={[invitationCard]} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </section>
  );
}
