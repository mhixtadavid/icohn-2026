import { z } from "zod";
import { wedding, enabledEvents } from "@/content/wedding";
import { MAX_FILES_PER_BATCH } from "@/lib/upload-policy";

const trimmed = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  trimmed(max)
    .optional()
    .transform((v) => (v ? v : null));

/** Accepts 080..., +234 80..., 234-80... and similar Nigerian/international formats. */
export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(20, "Please enter a valid phone number")
  .regex(/^\+?[0-9 ()-]{7,20}$/, "Please enter a valid phone number");

export function normalizePhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("234")) digits = "0" + digits.slice(3);
  return digits;
}

const eventIds = enabledEvents().map((e) => e.id) as [string, ...string[]];

export const rsvpSchema = z
  .object({
    fullName: trimmed(120).min(2, "Please enter your full name"),
    phone: phoneSchema,
    email: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((v) => (v ? v : null))
      .pipe(z.string().email("Please enter a valid email").nullable()),
    attending: z.boolean({ message: "Please let us know if you can attend" }),
    events: z.array(z.enum(eventIds)).max(eventIds.length).default([]),
    additionalGuests: z.coerce
      .number()
      .int()
      .min(0)
      .max(wedding.rsvp.maxAdditionalGuests)
      .default(0),
    note: optionalText(1000),
    inviteCode: z.string().trim().max(60).optional(),
    /** Honeypot: real people never fill this in. */
    website: z.string().max(0).optional(),
  })
  .refine((d) => !d.attending || d.events.length > 0, {
    message: "Please choose at least one event",
    path: ["events"],
  });

export type RsvpInput = z.input<typeof rsvpSchema>;

export const uploadSignSchema = z.object({
  guestName: optionalText(80),
  caption: optionalText(500),
  files: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(255),
        type: z.string().max(100),
        size: z.number().int().positive(),
      }),
    )
    .min(1, "Please choose at least one file")
    .max(MAX_FILES_PER_BATCH, `You can upload up to ${MAX_FILES_PER_BATCH} files at a time`),
  website: z.string().max(0).optional(),
});
