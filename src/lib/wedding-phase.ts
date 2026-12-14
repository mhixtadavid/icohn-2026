import { wedding } from "@/content/wedding";
import { lagosDayKey } from "@/lib/format";

export type WeddingPhase =
  | { kind: "countdown"; days: number; hours: number; minutes: number; seconds: number }
  | { kind: "today"; started: boolean }
  | { kind: "married"; daysSince: number };

/** Determines what the countdown should show at a given moment (Lagos time). */
export function weddingPhase(nowMs: number): WeddingPhase {
  const target = new Date(wedding.weddingDate).getTime();
  const sameDay = lagosDayKey(new Date(nowMs)) === lagosDayKey(new Date(target));

  if (sameDay) return { kind: "today", started: nowMs >= target };

  const diff = target - nowMs;
  if (diff > 0) {
    const s = Math.floor(diff / 1000);
    return {
      kind: "countdown",
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
  }
  return { kind: "married", daysSince: Math.floor(-diff / 86_400_000) };
}
