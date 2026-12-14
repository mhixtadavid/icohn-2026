import "server-only";
import { z } from "zod";

const schema = z.object({
  /** OAuth client + refresh token for the couple's Google account (npm run google:connect). */
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_REFRESH_TOKEN: z.string().min(1),
  /** Private Drive folder that receives guest uploads. */
  GOOGLE_DRIVE_FOLDER_ID: z.string().min(1),
  /** Google Sheet (inside that folder) that receives RSVPs. */
  GOOGLE_RSVP_SHEET_ID: z.string().min(1),
  /** Test-only overrides (point at a local Google mock). Leave unset in production. */
  GOOGLE_API_BASE: z.string().url().optional(),
  GOOGLE_TOKEN_URL: z.string().url().optional(),

  /** Optional code guests must enter to RSVP (invitation-only weddings). */
  RSVP_INVITE_CODE: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof schema>;

let cached: ServerEnv | null = null;

/** Validated lazily so `next build` works without secrets present. */
export function env(): ServerEnv {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid server environment:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}
