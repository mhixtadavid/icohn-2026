import "server-only";
import { env } from "./env";

/**
 * Minimal Google Drive v3 + Sheets v4 client (REST via fetch).
 *
 * Auth: an OAuth 2.0 refresh token for the couple's Google account, so guest
 * uploads and the RSVP sheet live in (and count against) their own Drive.
 * Service accounts can't be used: they have no storage quota on personal
 * Google accounts.
 *
 * Credentials never leave the server. Browsers only ever receive a
 * single-use resumable *session* URL for the one file they are uploading.
 */

const DRIVE = () => env().GOOGLE_API_BASE ?? "https://www.googleapis.com";
const SHEETS = () => env().GOOGLE_API_BASE ?? "https://sheets.googleapis.com";
const TOKEN_URL = () => env().GOOGLE_TOKEN_URL ?? "https://oauth2.googleapis.com/token";

let cachedToken: { value: string; expiresAt: number } | null = null;

async function accessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const e = env();
  const res = await fetch(TOKEN_URL(), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: e.GOOGLE_CLIENT_ID,
      client_secret: e.GOOGLE_CLIENT_SECRET,
      refresh_token: e.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Google token refresh failed (${res.status}). Re-run npm run google:connect.`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return cachedToken.value;
}

async function google(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${await accessToken()}`);
  return fetch(url, { ...init, headers, cache: "no-store" });
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  trashed?: boolean;
  parents?: string[];
  appProperties?: Record<string, string>;
}

/**
 * Starts a resumable upload into the guest-uploads folder and returns the
 * session URL the browser uploads to. Passing the browser's Origin makes
 * Google answer the browser's PUT with the right CORS headers.
 */
export async function createUploadSession(opts: {
  name: string;
  mimeType: string;
  size: number;
  description: string;
  origin: string;
  appProperties: Record<string, string>;
}): Promise<string> {
  const res = await google(`${DRIVE()}/upload/drive/v3/files?uploadType=resumable&fields=id`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": opts.mimeType,
      "X-Upload-Content-Length": String(opts.size),
      Origin: opts.origin,
    },
    body: JSON.stringify({
      name: opts.name,
      mimeType: opts.mimeType,
      parents: [env().GOOGLE_DRIVE_FOLDER_ID],
      description: opts.description,
      appProperties: opts.appProperties,
    }),
  });
  const location = res.headers.get("location");
  if (!res.ok || !location) {
    throw new Error(`Drive upload session failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  }
  return location;
}

export async function getFile(id: string): Promise<DriveFile | null> {
  const res = await google(
    `${DRIVE()}/drive/v3/files/${encodeURIComponent(id)}?fields=id,name,mimeType,size,trashed,parents,appProperties`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Drive get failed (${res.status})`);
  return (await res.json()) as DriveFile;
}

/** First `n` bytes of a file, for signature checks. */
export async function readHead(id: string, n = 64): Promise<Uint8Array> {
  const res = await google(`${DRIVE()}/drive/v3/files/${encodeURIComponent(id)}?alt=media`, {
    headers: { Range: `bytes=0-${n - 1}` },
  });
  if (!res.ok) throw new Error(`Drive read failed (${res.status})`);
  return new Uint8Array(await res.arrayBuffer()).slice(0, n);
}

/** Merges hidden app properties on a file (e.g. marking it verified). */
export async function setAppProperties(id: string, appProperties: Record<string, string>): Promise<void> {
  const res = await google(`${DRIVE()}/drive/v3/files/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appProperties }),
  });
  if (!res.ok) throw new Error(`Drive update failed (${res.status})`);
}

/** Moves a file to the Drive trash (recoverable for 30 days). */
export async function trashFile(id: string): Promise<void> {
  const res = await google(`${DRIVE()}/drive/v3/files/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ trashed: true }),
  });
  if (!res.ok && res.status !== 404) throw new Error(`Drive trash failed (${res.status})`);
}

/**
 * Appends one row to the RSVP sheet. RAW input means guest text is stored
 * exactly as typed and is never interpreted as a formula.
 */
export async function appendRsvpRow(values: (string | number)[]): Promise<void> {
  const sheet = encodeURIComponent(env().GOOGLE_RSVP_SHEET_ID);
  const res = await google(
    `${SHEETS()}/v4/spreadsheets/${sheet}/values/${encodeURIComponent("RSVPs!A:J")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ values: [values] }),
    },
  );
  if (!res.ok) throw new Error(`Sheets append failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
}
