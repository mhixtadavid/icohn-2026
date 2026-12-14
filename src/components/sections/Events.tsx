import { CalendarPlus, Clock, Download, MapPin, Navigation, Shirt } from "lucide-react";
import { enabledEvents, type Venue, type WeddingEvent } from "@/content/wedding";
import { formatLongDate, formatTime } from "@/lib/format";
import { googleCalendarUrl, isCalendarReady } from "@/lib/calendar";
import { mapsDirectionsUrl, mapsEmbedUrl, mapsSearchUrl } from "@/lib/maps";
import { siteUrl } from "@/lib/site";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

const mapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY;

/** One map per distinct venue, shown full-width beneath the event cards. */
function VenueMap({ venue }: { venue: Venue }) {
  return (
    <Reveal className="mx-auto mt-8 max-w-6xl overflow-hidden bg-wine-900 shadow-[0_40px_80px_-40px_rgb(42_10_18/0.6)]">
      <div className="flex flex-wrap items-center justify-between gap-4 px-8 py-6 text-ivory sm:px-10">
        <div>
          <p className="eyebrow text-gold-300">The Venue</p>
          <p className="mt-2 font-display text-2xl">{venue.name}</p>
          <address className="text-sm text-ivory/70 not-italic">{venue.address}</address>
        </div>
        <a href={mapsDirectionsUrl(venue)} target="_blank" rel="noopener noreferrer" className="btn-gold min-h-11 px-5 text-[0.68rem]">
          <Navigation className="size-4" strokeWidth={1.5} aria-hidden="true" /> Get directions
        </a>
      </div>
      <div className="relative aspect-[4/3] w-full border-t border-gold-500/20 bg-wine-950 sm:aspect-[21/9]">
        <iframe
          title={`Map showing ${venue.name}`}
          src={mapsEmbedUrl(venue, mapsKey)}
          className="absolute inset-0 h-full w-full grayscale-[35%] sepia-[15%]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <a
          href={mapsSearchUrl(venue)}
          target="_blank"
          rel="noopener noreferrer"
          className="eyebrow absolute right-3 bottom-3 bg-ivory/95 px-3 py-2 text-[0.6rem] text-wine-900 shadow"
        >
          Open in Google Maps
        </a>
      </div>
    </Reveal>
  );
}

function EventCard({ event, index }: { event: WeddingEvent; index: number }) {
  const gcal = googleCalendarUrl(event, siteUrl());
  const v = event.venue;

  return (
    <Reveal as="article" delay={index * 0.1} className="flex flex-col overflow-hidden bg-wine-900 text-ivory shadow-[0_40px_80px_-40px_rgb(42_10_18/0.6)]">
      <div className="flex-1 p-8 sm:p-10">
        <div className="flex items-baseline justify-between gap-4">
          <p className="eyebrow text-gold-300">{event.label}</p>
          <span className="font-display text-5xl text-gold-500/40 italic" aria-hidden="true">
            0{index + 1}
          </span>
        </div>
        <h3 className="display mt-4 text-4xl sm:text-[2.75rem]">{event.title}</h3>
        <p className="mt-4 leading-relaxed text-ivory/70">{event.description}</p>

        <dl className="mt-8 space-y-5 border-t border-ivory/10 pt-8 text-sm">
          <div className="flex gap-4">
            <dt className="sr-only">Date and time</dt>
            <Clock className="mt-0.5 size-5 shrink-0 text-gold-400" strokeWidth={1.25} aria-hidden="true" />
            <dd>
              {event.start ? (
                <>
                  <span className="block text-base text-ivory">{formatLongDate(event.start)}</span>
                  <span className="text-ivory/70">{event.timingNote ?? formatTime(event.start)}</span>
                </>
              ) : (
                <span className="text-base text-ivory">{event.timingNote ?? "Time to be announced"}</span>
              )}
            </dd>
          </div>

          <div className="flex gap-4">
            <dt className="sr-only">Venue</dt>
            <MapPin className="mt-0.5 size-5 shrink-0 text-gold-400" strokeWidth={1.25} aria-hidden="true" />
            <dd>
              {v ? (
                <>
                  <span className="block text-base text-ivory">{v.name}</span>
                  <address className="text-ivory/70 not-italic">{v.address}</address>
                  {event.sameVenueAs && (
                    <span className="mt-1 block text-gold-300">Same venue as the ceremony</span>
                  )}
                </>
              ) : (
                <>
                  <span className="block text-base text-ivory">Venue to be announced</span>
                  <span className="text-ivory/70">Details will be shared here and with guests before the day.</span>
                </>
              )}
            </dd>
          </div>

          {event.dressCode && (
            <div className="flex gap-4">
              <dt className="sr-only">Dress code</dt>
              <Shirt className="mt-0.5 size-5 shrink-0 text-gold-400" strokeWidth={1.25} aria-hidden="true" />
              <dd className="text-ivory/70">{event.dressCode}</dd>
            </div>
          )}
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          {v && (
            <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-gold min-h-11 px-5 text-[0.68rem]">
              <Navigation className="size-4" strokeWidth={1.5} aria-hidden="true" /> Get directions
            </a>
          )}
          {gcal && (
            <a href={gcal} target="_blank" rel="noopener noreferrer" className="btn-outline min-h-11 px-5 text-[0.68rem] text-gold-300">
              <CalendarPlus className="size-4" strokeWidth={1.5} aria-hidden="true" /> Google Calendar
            </a>
          )}
          {isCalendarReady(event) && (
            <a href={`/api/calendar/${event.id}`} className="btn-outline min-h-11 px-5 text-[0.68rem] text-gold-300" download>
              <Download className="size-4" strokeWidth={1.5} aria-hidden="true" /> Apple / Outlook (.ics)
            </a>
          )}
        </div>
        {event.endIsEstimate && (
          <p className="mt-4 text-xs text-ivory/45">Calendar entries use an estimated end time.</p>
        )}
      </div>

    </Reveal>
  );
}

export function Events() {
  const events = enabledEvents();
  const anyCalendar = events.filter(isCalendarReady).length > 1;
  const venues = events.flatMap((e) => (e.venue && !e.sameVenueAs ? [e.venue] : []));

  return (
    <section id="celebration" className="grain bg-sand/60 px-5 py-24 sm:px-6 sm:py-32">
      <SectionHeading eyebrow="The Celebration" title={<>When &amp; <em className="text-gold-600">where</em></>}>
        <p>
          The ceremony and the reception both hold at RCCG Jesus Court Parish. The reception follows immediately after
          the service.
        </p>
      </SectionHeading>

      <div className={`mx-auto mt-16 grid max-w-6xl gap-8 ${events.length > 1 ? "lg:grid-cols-2" : "max-w-2xl"}`}>
        {events.map((e, i) => (
          <EventCard key={e.id} event={e} index={i} />
        ))}
      </div>

      {venues.map((v) => (
        <VenueMap key={v.name} venue={v} />
      ))}

      {anyCalendar && (
        <div className="mt-10 text-center">
          <a href="/api/calendar/all" className="btn-outline text-wine-900" download>
            <Download className="size-4" strokeWidth={1.5} aria-hidden="true" /> Add all events to my calendar
          </a>
        </div>
      )}
    </section>
  );
}
