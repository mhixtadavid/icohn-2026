import placeholders from "@/content/photo-placeholders.json";

const map: Record<string, string> = placeholders;

/** Spread onto next/image: shows a tiny blurred preview until the photo has loaded. */
export function blurProps(src: string): { placeholder?: "blur"; blurDataURL?: string } {
  const data = map[src];
  return data ? { placeholder: "blur", blurDataURL: data } : {};
}
