"use client";

import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { photoCategories, photos, type PhotoCategory } from "@/content/photos";
import { SectionHeading } from "../ui/SectionHeading";
import { Lightbox } from "../Lightbox";

/** Photos shown at first, and added per "Show more" tap, so phones don't fetch all at once. */
const BATCH = 12;

export function Gallery() {
  const [filter, setFilter] = useState<PhotoCategory | "all">("all");
  const [limit, setLimit] = useState(BATCH);
  const [open, setOpen] = useState<number | null>(null);

  const shown = useMemo(
    () => (filter === "all" ? photos : photos.filter((p) => p.category === filter)),
    [filter],
  );

  return (
    <section id="gallery" className="bg-wine-900 px-4 py-24 text-ivory sm:px-6 sm:py-32">
      <SectionHeading eyebrow="Our Memories" title={<>Moments <em className="text-gold-300">we treasure</em></>} tone="dark">
        <p>A few of our favourite moments so far. Tap any photo to view it full screen.</p>
      </SectionHeading>

      <div className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-2" role="group" aria-label="Filter photos">
        {photoCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setFilter(c.id);
              setLimit(BATCH);
            }}
            aria-pressed={filter === c.id}
            className={`eyebrow min-h-11 rounded-full px-5 text-[0.62rem] transition ${
              filter === c.id ? "bg-gold-500 text-wine-950" : "text-ivory/70 ring-1 ring-ivory/20 hover:text-ivory hover:ring-ivory/50"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <motion.ul
        key={filter}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mt-12 max-w-7xl columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4">
          {shown.slice(0, limit).map((p, i) => (
            <li key={p.src} className="mb-3 break-inside-avoid sm:mb-4">
              <button
                type="button"
                onClick={() => setOpen(i)}
                className="group relative block w-full overflow-hidden bg-wine-950"
                aria-label={`View photo: ${p.alt}`}
              >
                <Image
                  src={p.src}
                  {...blurProps(p.src)}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  sizes="(min-width: 1280px) 22vw, (min-width: 768px) 31vw, 48vw"
                  className="h-auto w-full transition duration-[1.2s] ease-(--ease-silk) group-hover:scale-[1.04]"
                  loading="lazy"
                />
                <span className="absolute inset-0 bg-wine-950/0 transition duration-500 group-hover:bg-wine-950/20" />
              </button>
            </li>
          ))}
      </motion.ul>

      {shown.length > limit && (
        <div className="mt-12 text-center">
          <button type="button" onClick={() => setLimit((l) => l + BATCH)} className="btn-outline">
            Show more photos ({shown.length - limit} more)
          </button>
        </div>
      )}

      <Lightbox photos={shown} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </section>
  );
}
