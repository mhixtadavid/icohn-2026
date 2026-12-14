import { z } from "zod";
import { isAllowedMime, MAX_FILES_PER_BATCH, signatureMatches } from "@/lib/upload-policy";
import { env } from "@/server/env";
import { getFile, readHead, setAppProperties, trashFile } from "@/server/drive";
import { isSameOrigin, json } from "@/server/request";

const schema = z.object({
  batchId: z.string().uuid(),
  driveFileIds: z.array(z.string().regex(/^[\w-]{10,200}$/)).min(1).max(MAX_FILES_PER_BATCH),
});

type Outcome = { driveFileId: string; status: "ready" | "rejected" | "missing" };

/**
 * Step 2 of an upload. For each file the browser says it uploaded, confirm
 * with Google Drive that the file is in the uploads folder, was created for
 * *this* batch (hidden appProperties), has the declared size and starts with
 * a real photo/video signature. Failures are moved to the Drive trash.
 */
export async function POST(req: Request) {
  if (!isSameOrigin(req)) return json({ error: "Forbidden" }, 403);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 422);
  const { batchId, driveFileIds } = parsed.data;
  const folderId = env().GOOGLE_DRIVE_FOLDER_ID;

  const results: Outcome[] = await Promise.all(
    [...new Set(driveFileIds)].map(async (driveFileId): Promise<Outcome> => {
      const file = await getFile(driveFileId).catch(() => null);
      const props = file?.appProperties ?? {};
      const ours =
        file !== null &&
        props.batchId === batchId &&
        props.status === "pending" &&
        (file.parents ?? []).includes(folderId);
      if (!file || !ours) return { driveFileId, status: "missing" };

      const mime = props.declaredMime ?? "";
      let ok = !file.trashed && isAllowedMime(mime) && Number(file.size) === Number(props.expectedSize);
      if (ok && isAllowedMime(mime)) {
        try {
          ok = signatureMatches(mime, await readHead(file.id));
        } catch {
          ok = false;
        }
      }

      if (!ok) {
        await setAppProperties(file.id, { status: "rejected" }).catch(() => undefined);
        await trashFile(file.id).catch(() => undefined);
        return { driveFileId, status: "rejected" };
      }
      await setAppProperties(file.id, { status: "verified" });
      return { driveFileId, status: "ready" };
    }),
  );

  return json({ results });
}
