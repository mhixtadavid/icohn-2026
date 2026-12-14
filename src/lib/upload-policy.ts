/**
 * Upload policy shared by the browser (instant feedback) and the server
 * (authoritative checks). SVG/HTML and other active content are never accepted.
 */

export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
] as const;

export const VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/3gpp",
] as const;

export type AllowedMime = (typeof IMAGE_TYPES)[number] | (typeof VIDEO_TYPES)[number];

export const MAX_IMAGE_BYTES = 30 * 1024 * 1024; // 30 MB
export const MAX_VIDEO_BYTES = 750 * 1024 * 1024; // 750 MB
export const MAX_FILES_PER_BATCH = 20;

const EXT_TO_MIME: Record<string, AllowedMime> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  gif: "image/gif",
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  "3gp": "video/3gpp",
};

export const MIME_TO_EXT: Record<AllowedMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "video/3gpp": "3gp",
};

export const ACCEPT_ATTR = [...IMAGE_TYPES, ...VIDEO_TYPES, ".heic", ".heif", ".mov"].join(",");

export function isAllowedMime(m: string): m is AllowedMime {
  return (IMAGE_TYPES as readonly string[]).includes(m) || (VIDEO_TYPES as readonly string[]).includes(m);
}

export function kindOf(m: AllowedMime): "image" | "video" {
  return m.startsWith("image/") ? "image" : "video";
}

/**
 * Browsers often report "" or "application/octet-stream" for HEIC/MOV files;
 * fall back to the extension in that case.
 */
export function resolveMime(name: string, reported: string): AllowedMime | null {
  const r = reported.toLowerCase();
  if (isAllowedMime(r)) return r;
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return EXT_TO_MIME[ext] ?? null;
}

export function maxBytesFor(m: AllowedMime): number {
  return kindOf(m) === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
}

const HEIF_BRANDS = ["heic", "heix", "hevc", "hevx", "heim", "heis", "mif1", "msf1", "avif"];

/**
 * Checks the first bytes of an uploaded object against the declared type so a
 * renamed executable/HTML file can't be stored as a "photo".
 */
export function signatureMatches(mime: AllowedMime, head: Uint8Array): boolean {
  const ascii = (from: number, to: number) =>
    String.fromCharCode(...head.slice(from, to));
  const startsWith = (...bytes: number[]) => bytes.every((b, i) => head[i] === b);
  const ftypBrand = ascii(4, 8) === "ftyp" ? ascii(8, 12).toLowerCase() : null;

  switch (mime) {
    case "image/jpeg":
      return startsWith(0xff, 0xd8, 0xff);
    case "image/png":
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "image/gif":
      return ascii(0, 4) === "GIF8";
    case "image/webp":
      return ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
    case "image/heic":
    case "image/heif":
      return ftypBrand !== null && HEIF_BRANDS.includes(ftypBrand);
    case "video/webm":
      return startsWith(0x1a, 0x45, 0xdf, 0xa3);
    case "video/mp4":
    case "video/3gpp":
    case "video/quicktime": {
      if (ftypBrand !== null) return !HEIF_BRANDS.includes(ftypBrand);
      // Older QuickTime files may begin with other top-level atoms.
      return mime === "video/quicktime" && ["wide", "moov", "mdat", "free", "skip", "pnot"].includes(ascii(4, 8));
    }
  }
}
