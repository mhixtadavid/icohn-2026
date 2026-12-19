/**
 * Single source of truth for all wedding content.
 *
 * Every confirmed fact below comes from the official invitation card in the
 * couple's Google Drive folder ("ICOHN 2026 PHOTOS & DESIGNS"). Anything not
 * on the card is `null` and marked `TODO(couple)`. The UI hides or softens
 * sections whose data is missing, so nothing is ever invented.
 */

export type EventId = "traditional" | "ceremony" | "reception";

export interface Venue {
  name: string;
  /** Address exactly as printed on the invitation. */
  address: string;
  /**
   * Optional verified Google Maps Place ID (preferred) or "lat,lng".
   * TODO(couple): drop a pin at the venue in Google Maps, share it, and paste
   * the Place ID or coordinates here for pinpoint directions.
   */
  placeId?: string | null;
  coordinates?: { lat: number; lng: number } | null;
}

export interface WeddingEvent {
  id: EventId;
  label: string;
  title: string;
  /** ISO 8601 with the Lagos offset (+01:00), or null when not yet confirmed. */
  start: string | null;
  /** End time used for calendar entries. */
  end: string | null;
  /** True when `end` is an estimate rather than a confirmed time. */
  endIsEstimate?: boolean;
  /** Free-text timing when there is no fixed clock time (e.g. "after service"). */
  timingNote?: string;
  description: string;
  venue: Venue | null;
  dressCode?: string | null;
  /** Set when this event shares another event's venue (its map isn't repeated). */
  sameVenueAs?: EventId;
  enabled: boolean;
}

export interface StoryChapter {
  id: string;
  kicker: string;
  title: string;
  /** null = waiting for the couple's own words (rendered as a placeholder). */
  body: string | null;
  photo: string;
  photoAlt: string;
}

export interface WeddingConfig {
  couple: {
    first: { name: string; fullName: string };
    second: { name: string; fullName: string };
    monogram: string;
  };
  families: { parents: string; origin: string }[];
  tagline: string;
  weddingDate: string;
  timeZone: string;
  locationLine: string;
  hashtag: string | null;
  rsvp: { phones: string[]; deadline: string | null; maxAdditionalGuests: number };
  events: WeddingEvent[];
  colours: { name: string; hex: string }[];
  story: { intro: string; chapters: StoryChapter[]; messageToGuests: string | null };
  closing: { message: string; photo: string };
  /** Background music. `credit` is required by the recording's licence; shown in the footer. */
  music: {
    src: string | null;
    title: string | null;
    credit: { text: string; href: string } | null;
  };
  /** Guest uploads go straight from the browser to Cloudinary (unsigned preset; public values only). */
  uploads: { cloudName: string; uploadPreset: string; folder: string };
  /** Bank details for monetary gifts (supplied by the couple). */
  gifts: { bank: string; accountName: string; accountNumber: string; currency: string } | null;
  social: { label: string; href: string }[];
}

/** Confirmed by the couple: the ceremony and the reception share this venue. */
const churchVenue: Venue = {
  name: "RCCG Jesus Court Parish",
  address: "G.U. Ake Road, Adjacent NNPC, Rivers State",
  placeId: null,
  coordinates: null,
};

export const wedding: WeddingConfig = {
  couple: {
    // Order and spelling exactly as on the invitation card.
    first: { name: "Chinwe", fullName: "Chinwe Favour" },
    second: { name: "Ogbonnaya", fullName: "Ogbonnaya Noble" },
    monogram: "C & O",
  },

  families: [
    {
      parents: "Pastor (Engr) and Dr (Mrs) Ignatius Ebelechukwu Okeke",
      origin: "of Umumkpoloka Ifite-Okoh, Orumba North LGA, Anambra State",
    },
    {
      parents: "Chief and Lolo Omeudo Harrison Chukwu Aja",
      origin: "of Ajaunoke Amenu-Uburu, Ohaozara LGA, Ebonyi State",
    },
  ],

  tagline: "Two hearts, one journey, forever together",

  /** Main moment used by the countdown: the solemnization. */
  weddingDate: "2026-12-19T12:00:00+01:00",
  timeZone: "Africa/Lagos",
  locationLine: "Rivers State, Nigeria",

  /** TODO(couple): wedding hashtag, if any (e.g. "#ICOHN2026"). */
  hashtag: null,

  rsvp: {
    phones: ["08035066673", "08134648485"],
    /** TODO(couple): RSVP deadline, e.g. "2026-12-16". */
    deadline: null,
    /**
     * Additional guests each invitee may bring. 0 hides the field.
     * TODO(couple): confirm whether plus-ones are permitted.
     */
    maxAdditionalGuests: 0,
  },

  events: [
    {
      id: "traditional",
      label: "Traditional Marriage",
      title: "Igba Nkwu — Traditional Wedding",
      // TODO(couple): add confirmed date, time and venue to show this event.
      start: null,
      end: null,
      description:
        "The traditional marriage rites, celebrated with both families.",
      venue: null,
      enabled: false,
    },
    {
      id: "ceremony",
      label: "The Ceremony",
      title: "Solemnization of Holy Matrimony",
      start: "2026-12-19T12:00:00+01:00", // moved from 10:00 AM (confirmed 16 Dec 2026)
      // The card gives a start time only. Two hours is an estimate used for
      // calendar entries. TODO(couple): confirm the end time.
      end: "2026-12-19T14:00:00+01:00",
      endIsEstimate: true,
      timingNote: "12:00 PM prompt",
      description:
        "The families of Okeke and Aja cordially invite you to the solemnization of holy matrimony of their children, Chinwe Favour and Ogbonnaya Noble.",
      venue: churchVenue,
      dressCode: "Colours of the day: Burgundy, Burnt Orange, Green and White",
      enabled: true,
    },
    {
      id: "reception",
      label: "The Celebration",
      title: "Wedding Reception",
      start: null,
      end: null,
      timingNote: "Follows immediately after the service",
      description:
        "Join us straight after the service as we eat, dance and celebrate the newly-weds.",
      venue: churchVenue,
      sameVenueAs: "ceremony",
      dressCode: "Colours of the day: Burgundy, Burnt Orange, Green and White",
      enabled: true,
    },
  ],

  colours: [
    { name: "Burgundy", hex: "#7A1430" },
    { name: "Burnt Orange", hex: "#CC5A1E" },
    { name: "Green", hex: "#0F6B4C" },
    { name: "White", hex: "#FFFFFF" },
  ],

  story: {
    intro:
      "Every love story is beautiful, but ours is our favourite. Here is a glimpse of the road that led us to forever.",
    // In the couple's own words (sent 16 Dec 2026), with light spelling fixes only.
    chapters: [
      {
        id: "met",
        kicker: "2021",
        title: "The first hello",
        body: "We met at school. A simple hello that neither of us thought would mean so much.",
        photo: "/photos/casual-couple.jpg",
        photoAlt: "Chinwe and Ogbonnaya sitting together outdoors",
      },
      {
        id: "friendship",
        kicker: "Chapter Two",
        title: "The friendship",
        body: "Long talks, lots of laughter, arguments, annoying moments, little misunderstandings. This is the most interesting part of our journey.",
        photo: "/photos/garden-couple-2.jpg",
        photoAlt: "The couple laughing together in a garden",
      },
      {
        id: "love",
        kicker: "Chapter Three",
        title: "The day love came",
        body: "One amazing day, friendship quietly turned into something deeper. We both knew it was love.",
        photo: "/photos/garden-studio-couple.jpg",
        photoAlt: "A studio portrait of the couple",
      },
      {
        id: "proposal",
        kicker: "Chapter Four",
        title: "The proposal",
        body: "Hmmm, Noble Ogbonnaya (my man) is a very interesting and funny guy. That fateful evening we were just gisting as usual, and he casually popped the question. Caught unawares, but with a bright smile, I slowly said yes, and forever began. Just like they say, “great things come in little packages.”",
        photo: "/photos/white-gaze.jpg",
        photoAlt: "Chinwe in white lace gazing at Ogbonnaya",
      },
    ],
    /** Drafted for the couple at the developer's request (16 Dec 2026); they may reword it. */
    messageToGuests:
      "Thank you for being part of our story. Your love, prayers and support have carried us this far, and we can't wait to celebrate this new beginning with you.",
  },

  closing: {
    message:
      "Two hearts, one beautiful journey, and a lifetime of memories waiting to be made. We cannot wait to celebrate this special chapter with you.",
    photo: "/photos/trad-couple-fan.jpg",
  },

  // Switched from Google Drive to Cloudinary on the wedding day (19 Dec 2026).
  // Disable the "noble_wedding" upload preset in Cloudinary once uploads are finished.
  uploads: { cloudName: "ddgbocsy9", uploadPreset: "noble_wedding", folder: "wedding-guest-uploads" },

  gifts: {
    bank: "Access Bank",
    accountName: "Chukwu Ogbonnaya Harrison Noble",
    accountNumber: "0039375563",
    currency: "₦ Naira",
  },

  /**
   * "Obim" by Timi Dakolo ft. Ebuka & Noble Igwe, chosen by the couple (16 Dec 2026).
   * Supplied as an MP3, re-encoded to AAC 96 kbps. Commercial recording: rights not cleared.
   */
  music: {
    src: "/audio/obim.m4a",
    title: "Obim · Timi Dakolo ft. Ebuka & Noble Igwe",
    credit: null,
  },

  /** TODO(couple): Instagram/TikTok links, if they'd like them shown. */
  social: [],
};

export const enabledEvents = (): WeddingEvent[] =>
  wedding.events.filter((e) => e.enabled);

export const coupleNames = `${wedding.couple.first.name} & ${wedding.couple.second.name}`;
