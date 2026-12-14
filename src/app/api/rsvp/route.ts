import { timingSafeEqual } from "node:crypto";
import { wedding } from "@/content/wedding";
import { rsvpSchema } from "@/lib/schemas";
import { formatDateTimeLagos } from "@/lib/format";
import { appendRsvpRow } from "@/server/drive";
import { env } from "@/server/env";
import { clientIp, isSameOrigin, json, rateLimit } from "@/server/request";

/** Saves an RSVP as a new row in the couple's Google Sheet. */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ error: "Forbidden" }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }

  const parsed = rsvpSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return json({ error: "Please check the highlighted fields", fieldErrors }, 422);
  }
  const d = parsed.data;

  // Silently accept bot submissions that filled the honeypot.
  if (d.website) return json({ ok: true });

  const code = env().RSVP_INVITE_CODE;
  if (code) {
    const given = Buffer.from((d.inviteCode ?? "").toUpperCase());
    const expected = Buffer.from(code.toUpperCase());
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      return json(
        { error: "That invitation code doesn't look right", fieldErrors: { inviteCode: "Invalid invitation code" } },
        422,
      );
    }
  }

  if (!rateLimit({ key: `rsvp:${clientIp(req)}`, limit: 15, windowSeconds: 3600 })) {
    return json({ error: "Too many submissions. Please try again later." }, 429);
  }

  const eventTitle = (id: string) => wedding.events.find((e) => e.id === id)?.title ?? id;
  try {
    await appendRsvpRow([
      formatDateTimeLagos(new Date()),
      d.fullName,
      d.phone,
      d.email ?? "",
      d.attending ? "Attending" : "Declined",
      d.attending ? d.events.map(eventTitle).join(", ") : "",
      d.attending ? d.additionalGuests : 0,
      d.note ?? "",
    ]);
  } catch (err) {
    console.error("rsvp append failed", err);
    return json(
      { error: "We couldn't save your RSVP just now. Please try again, or call the numbers below." },
      503,
    );
  }

  return json({ ok: true });
}
