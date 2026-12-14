"use client";

/**
 * Serves photos from files pre-built by scripts/build-images.mjs instead of resizing them on
 * the server for each visitor (slow on small hosting plans, and the cache is lost on every
 * deploy). /photos/name.jpg at width W → /_img/name-W.webp. Anything else is served as is.
 */
export default function imageLoader({ src, width }: { src: string; width: number }): string {
  const match = /^\/photos\/([\w-]+)\.jpg$/.exec(src);
  return match ? `/_img/${match[1]}-${width}.webp` : src;
}
