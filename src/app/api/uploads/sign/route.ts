import { randomUUID } from "node:crypto";
import { uploadSignSchema } from "@/lib/schemas";
import { kindOf, maxBytesFor, MIME_TO_EXT, resolveMime } from "@/lib/upload-policy";
import { formatBytes } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import { createUploadSession } from "@/server/drive";
import { clientIp, isSameOrigin, json, rateLimit } from "@/server/request";

/** Drive file name: sortable Lagos timestamp, guest name and a short id. */
function driveName(guest: string | null, id: string, ext: string, now: Date): string {
  const stamp = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(now)
    .replace(",", "")
    .replace(":", "");
  const who = (guest ?? "Guest").replace(/[\u0000-\u001f\\/:*?"<>|]+/g, " ").trim().slice(0, 40) || "Guest";
  return `${stamp} — ${who} — ${id.slice(0, 8)}.${ext}`;
}

/**
 * Step 1 of an upload: validate the guest's files and open one Google Drive
 * resumable-upload session per file in the couple's private folder. The
 * browser then uploads straight to Google Drive, so large videos never pass
 * through this server and no Google credentials ever reach the browser.
 */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ error: "Forbidden" }, 403);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const parsed = uploadSignSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: parsed.error.issues[0]?.message ?? "Invalid upload" }, 422);
  }
  const { files, guestName, caption, website } = parsed.data;
  if (website) return json({ error: "Invalid upload" }, 400);

  const prepared = [];
  for (const f of files) {
    const mime = resolveMime(f.name, f.type);
    if (!mime) {
      return json({ error: `"${f.name}" isn't a supported photo or video format` }, 422);
    }
    if (f.size > maxBytesFor(mime)) {
      return json(
        { error: `"${f.name}" is too large (max ${formatBytes(maxBytesFor(mime))} for ${kindOf(mime)}s)` },
        422,
      );
    }
    prepared.push({ ...f, mime });
  }

  if (!rateLimit({ key: `upload:${clientIp(req)}`, limit: 150, windowSeconds: 3600, weight: prepared.length })) {
    return json({ error: "Upload limit reached. Please try again in a little while." }, 429);
  }

  const batchId = randomUUID();
  const now = new Date();
  // Google ties the session's CORS response to this origin.
  const origin = req.headers.get("origin") ?? siteUrl();
  const describe = (originalName: string) =>
    [caption, guestName ? `Shared by ${guestName}` : "Shared by a guest", `Original file: ${originalName}`]
      .filter(Boolean)
      .join("\n");

  try {
    const items = await Promise.all(
      prepared.map(async (f) => ({
        uploadUrl: await createUploadSession({
          name: driveName(guestName, randomUUID(), MIME_TO_EXT[f.mime], now),
          mimeType: f.mime,
          size: f.size,
          description: describe(f.name),
          origin,
          // Hidden metadata that step 2 checks to prove the file belongs to
          // this upload and has the size and type the guest declared.
          appProperties: { batchId, expectedSize: String(f.size), declaredMime: f.mime, status: "pending" },
        }),
      })),
    );
    return json({ batchId, items });
  } catch (err) {
    console.error("upload sign failed", err);
    return json({ error: "Uploads are temporarily unavailable. Please try again shortly." }, 503);
  }
}
