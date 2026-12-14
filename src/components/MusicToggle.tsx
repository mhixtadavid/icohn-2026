"use client";

import { useEffect, useRef, useState } from "react";
import { Music2 } from "lucide-react";
import { wedding } from "@/content/wedding";

const PAUSED_KEY = "wedding-music-paused";
const GESTURES = ["click", "keydown", "touchend"] as const;

/**
 * Background music, on by default.
 *
 * Browsers refuse to play sound before the visitor interacts with the page, so playback is
 * attempted straight away and, if refused, starts on the first tap/click/keypress (for most
 * guests that is "Open invitation" on the intro gate). The button pauses and resumes; a pause
 * is remembered for the rest of the visit so the music doesn't restart on reload.
 */
export function MusicToggle() {
  const src = wedding.music.src;
  const audio = useRef<HTMLAudioElement | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!src) return;
    const el = new Audio(src);
    el.loop = true;
    el.volume = 0.45;
    el.preload = "auto";
    audio.current = el;

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);

    const userPaused = () => sessionStorage.getItem(PAUSED_KEY) === "1";

    const removeGestures = () => GESTURES.forEach((g) => window.removeEventListener(g, onGesture, true));
    function onGesture(e: Event) {
      // A tap on the toggle itself is handled by its own click handler.
      if (button.current && e.target instanceof Node && button.current.contains(e.target)) return;
      if (userPaused()) return removeGestures();
      el.play().then(removeGestures, () => {
        /* not an activating gesture (e.g. Tab key); keep waiting */
      });
    }

    if (!userPaused()) {
      GESTURES.forEach((g) => window.addEventListener(g, onGesture, true));
      el.play().then(removeGestures, () => {
        /* autoplay blocked until the first interaction */
      });
    }

    // Don't play to an empty room: pause while the tab is hidden, resume on return.
    let resumeOnShow = false;
    const onVisibility = () => {
      if (document.hidden) {
        resumeOnShow = !el.paused;
        el.pause();
      } else if (resumeOnShow) {
        el.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      removeGestures();
      document.removeEventListener("visibilitychange", onVisibility);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.pause();
      audio.current = null;
    };
  }, [src]);

  if (!src) return null;

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      sessionStorage.removeItem(PAUSED_KEY);
      el.play().catch(() => setPlaying(false));
    } else {
      sessionStorage.setItem(PAUSED_KEY, "1");
      el.pause();
    }
  };

  const label = playing ? "Pause background music" : "Play background music";

  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
      className="flex size-11 items-center justify-center rounded-full transition hover:bg-current/10"
      aria-pressed={playing}
      aria-label={label}
      title={`${label}${wedding.music.title ? ` — ${wedding.music.title}` : ""}`}
      data-music-toggle
    >
      {playing ? (
        <span className="flex h-4 items-end gap-[3px]" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="music-bar w-[2px] rounded-full bg-current"
              style={{ animationDelay: `${i * -0.25}s` }}
            />
          ))}
        </span>
      ) : (
        <span className="relative" aria-hidden>
          <Music2 className="size-4" strokeWidth={1.5} />
          <span className="absolute top-1/2 left-1/2 h-[1.5px] w-5 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-current" />
        </span>
      )}
    </button>
  );
}
