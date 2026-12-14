import { enabledEvents } from "@/content/wedding";
import { buildIcs, isCalendarReady } from "@/lib/calendar";
import { siteUrl } from "@/lib/site";

/** GET /api/calendar/ceremony → .ics for one event; /api/calendar/all → every event. */
export async function GET(_req: Request, ctx: RouteContext<"/api/calendar/[eventId]">) {
  const { eventId } = await ctx.params;
  const events = enabledEvents().filter(isCalendarReady);
  const selected = eventId === "all" ? events : events.filter((e) => e.id === eventId);

  if (selected.length === 0) {
    return new Response("Event not found or not yet confirmed", { status: 404 });
  }

  const filename = eventId === "all" ? "chinwe-ogbonnaya-wedding.ics" : `chinwe-ogbonnaya-${eventId}.ics`;
  return new Response(buildIcs(selected, siteUrl()), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
