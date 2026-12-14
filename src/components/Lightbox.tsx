"use client";

import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import type { Photo } from "@/content/photos";

export function Lightbox({
  photos,
  index,
  onClose,
  onChange,
}: {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onChange: (i: number) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const open = index !== null;
  const many = photos.length > 1;

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onChange((index + dir + photos.length) % photos.length);
    },
    [index, onChange, photos.length],
  );

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, onClose]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  const photo = index !== null ? photos[index] : null;

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-wine-950/95 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={photo.src}
              className="relative h-[82svh] w-[94vw] cursor-grab touch-pan-y active:cursor-grabbing"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              drag={many ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={onDragEnd}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={photo.src}
                {...blurProps(photo.src)}
                alt={photo.alt}
                fill
                sizes="94vw"
                className="pointer-events-none object-contain select-none"
                draggable={false}
              />
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-ivory" onClick={(e) => e.stopPropagation()}>
            <span className="eyebrow text-ivory/70" aria-live="polite">
              {many ? `${index! + 1} / ${photos.length}` : ""}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="flex size-12 items-center justify-center rounded-full hover:bg-ivory/10"
              aria-label="Close photo viewer"
            >
              <X className="size-6" strokeWidth={1.25} />
            </button>
          </div>

          <p className="absolute inset-x-0 bottom-4 px-16 text-center font-display text-lg italic text-ivory/80">{photo.alt}</p>

          {many && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
                className="absolute left-2 hidden size-12 items-center justify-center rounded-full text-ivory hover:bg-ivory/10 sm:flex"
                aria-label="Previous photo"
              >
                <ChevronLeft className="size-7" strokeWidth={1} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
                className="absolute right-2 hidden size-12 items-center justify-center rounded-full text-ivory hover:bg-ivory/10 sm:flex"
                aria-label="Next photo"
              >
                <ChevronRight className="size-7" strokeWidth={1} />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
