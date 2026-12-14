import type { Venue } from "@/content/wedding";

/** Text used to find the venue when no Place ID / coordinates are set. */
const venueQuery = (v: Venue) => `${v.name}, ${v.address}`;

/** Opens the venue in Google Maps (app on mobile, web on desktop). */
export function mapsSearchUrl(v: Venue): string {
  const params = new URLSearchParams({ api: "1" });
  if (v.coordinates) {
    params.set("query", `${v.coordinates.lat},${v.coordinates.lng}`);
  } else {
    params.set("query", venueQuery(v));
  }
  if (v.placeId) params.set("query_place_id", v.placeId);
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

/** Starts turn-by-turn directions from the guest's current location. */
export function mapsDirectionsUrl(v: Venue): string {
  const params = new URLSearchParams({ api: "1", travelmode: "driving" });
  params.set(
    "destination",
    v.coordinates ? `${v.coordinates.lat},${v.coordinates.lng}` : venueQuery(v),
  );
  if (v.placeId) params.set("destination_place_id", v.placeId);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Embeddable map URL. Uses the official Maps Embed API when a browser key is
 * configured (restrict it by HTTP referrer), otherwise the key-less embed.
 */
export function mapsEmbedUrl(v: Venue, apiKey?: string): string {
  if (apiKey) {
    const q = v.placeId
      ? `place_id:${v.placeId}`
      : v.coordinates
        ? `${v.coordinates.lat},${v.coordinates.lng}`
        : venueQuery(v);
    return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(q)}`;
  }
  const q = v.coordinates
    ? `${v.coordinates.lat},${v.coordinates.lng}`
    : venueQuery(v);
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}
