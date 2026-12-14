import { wedding, type WeddingEvent } from "@/content/wedding";
import { mapsSearchUrl } from "@/lib/maps";

/** An event can be added to a calendar only with a confirmed start and a venue. */
export function isCalendarReady(
  e: WeddingEvent,
): e is WeddingEvent & { start: string; end: string; venue: NonNullable<WeddingEvent["venue"]> } {
  return Boolean(e.start && e.end && e.venue);
}

/** 20261219T090000Z */
function toUtcStamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function eventTitle(e: WeddingEvent): string {
  const { first, second } = wedding.couple;
  return `${first.name} & ${second.name} — ${e.title}`;
}

function eventDetails(e: WeddingEvent, siteUrl: string): string {
  const lines = [e.description];
  if (e.timingNote) lines.push(`Time: ${e.timingNote}`);
  if (e.id === "ceremony") {
    lines.push("Reception follows immediately after the service, at the same venue.");
  }
  if (e.dressCode) lines.push(e.dressCode);
  if (e.venue) {
    lines.push(`Venue: ${e.venue.name}, ${e.venue.address}`);
    lines.push(`Map: ${mapsSearchUrl(e.venue)}`);
  }
  lines.push(`Wedding website: ${siteUrl}`);
  return lines.join("\n");
}

export function googleCalendarUrl(e: WeddingEvent, siteUrl: string): string | null {
  if (!isCalendarReady(e)) return null;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle(e),
    dates: `${toUtcStamp(e.start)}/${toUtcStamp(e.end)}`,
    details: eventDetails(e, siteUrl),
    location: `${e.venue.name}, ${e.venue.address}`,
    ctz: wedding.timeZone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** RFC 5545 text escaping. */
function icsEscape(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/** Fold lines longer than 75 octets, as required by RFC 5545. */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let current = "";
  let currentLen = 0;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    const limit = out.length === 0 ? 75 : 74;
    if (currentLen + len > limit) {
      out.push(current);
      current = "";
      currentLen = 0;
    }
    current += ch;
    currentLen += len;
  }
  out.push(current);
  return out.join("\r\n ");
}

export function buildIcs(events: WeddingEvent[], siteUrl: string, now = new Date()): string {
  const ready = events.filter(isCalendarReady);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Chinwe & Ogbonnaya//Wedding//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const e of ready) {
    const location = `${e.venue.name}, ${e.venue.address}`;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.id}-${toUtcStamp(e.start)}@chinwe-ogbonnaya-wedding`,
      `DTSTAMP:${toUtcStamp(now.toISOString())}`,
      `DTSTART:${toUtcStamp(e.start)}`,
      `DTEND:${toUtcStamp(e.end)}`,
      `SUMMARY:${icsEscape(eventTitle(e))}`,
      `DESCRIPTION:${icsEscape(eventDetails(e, siteUrl))}`,
      `LOCATION:${icsEscape(location)}`,
      `URL:${siteUrl}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(`Tomorrow: ${eventTitle(e)}`)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
