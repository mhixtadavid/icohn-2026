"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, Check, CloudUpload, Film, ImageIcon, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import {
  ACCEPT_ATTR,
  MAX_FILES_PER_BATCH,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  kindOf,
  maxBytesFor,
  resolveMime,
} from "@/lib/upload-policy";
import { formatBytes } from "@/lib/format";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

type ItemState = "queued" | "uploading" | "verifying" | "done" | "error";

interface Item {
  key: string;
  file: File;
  kind: "image" | "video";
  preview: string | null;
  progress: number; // 0..1
  state: ItemState;
  error?: string;
}

const PARALLEL = 3;
const BROWSER_PREVIEWABLE = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "video/quicktime"];

/**
 * Sends the file into its Google Drive resumable-upload session, reporting
 * progress (fetch() can't). Resolves with the Drive file id Google returns.
 */
function putToDrive(sessionUrl: string, file: File, contentType: string, onProgress: (p: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", sessionUrl);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 201) {
        try {
          const id = (JSON.parse(xhr.responseText) as { id?: string }).id;
          if (id) return resolve(id);
        } catch {}
        return reject(new Error("Upload finished but Google Drive didn't confirm it"));
      }
      reject(new Error(`Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error. Please check your connection."));
    xhr.ontimeout = () => reject(new Error("The upload timed out"));
    xhr.send(file);
  });
}

export function UploadPortal() {
  const [items, setItems] = useState<Item[]>([]);
  const [guestName, setGuestName] = useState("");
  const [caption, setCaption] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // Free preview object URLs on unmount.
  useEffect(() => () => itemsRef.current.forEach((i) => i.preview && URL.revokeObjectURL(i.preview)), []);

  const patch = useCallback((key: string, p: Partial<Item>) => {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...p } : i)));
  }, []);

  const addFiles = (files: FileList | File[]) => {
    setNotice(null);
    const rejected: string[] = [];
    const next: Item[] = [];
    for (const file of Array.from(files)) {
      const mime = resolveMime(file.name, file.type);
      if (!mime) {
        rejected.push(`${file.name} (unsupported format)`);
        continue;
      }
      if (file.size > maxBytesFor(mime)) {
        rejected.push(`${file.name} (larger than ${formatBytes(maxBytesFor(mime))})`);
        continue;
      }
      if (file.size === 0) {
        rejected.push(`${file.name} (empty file)`);
        continue;
      }
      next.push({
        key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        kind: kindOf(mime),
        preview: BROWSER_PREVIEWABLE.includes(mime) ? URL.createObjectURL(file) : null,
        progress: 0,
        state: "queued",
      });
    }
    setItems((list) => {
      const pending = list.filter((i) => i.state !== "done");
      const room = MAX_FILES_PER_BATCH - pending.length;
      if (next.length > room) {
        rejected.push(`${next.length - room} file(s): up to ${MAX_FILES_PER_BATCH} at a time, please upload the rest after this batch`);
        next.splice(room).forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
      }
      return [...list, ...next];
    });
    if (rejected.length) setNotice({ tone: "error", text: `Some files were skipped: ${rejected.join("; ")}` });
  };

  const remove = (key: string) =>
    setItems((list) => {
      const it = list.find((i) => i.key === key);
      if (it?.preview) URL.revokeObjectURL(it.preview);
      return list.filter((i) => i.key !== key);
    });

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  async function upload() {
    const todo = items.filter((i) => i.state === "queued" || i.state === "error");
    if (!todo.length || busy) return;
    setBusy(true);
    setNotice(null);
    todo.forEach((i) => patch(i.key, { state: "uploading", progress: 0, error: undefined }));

    try {
      const signRes = await fetch("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          caption,
          files: todo.map((i) => ({ name: i.file.name, type: i.file.type, size: i.file.size })),
          website: "",
        }),
      });
      const signed = (await signRes.json().catch(() => ({}))) as {
        batchId?: string;
        items?: { uploadUrl: string }[];
        error?: string;
      };
      if (!signRes.ok || !signed.batchId || !signed.items) {
        throw new Error(signed.error ?? "We couldn't start the upload. Please try again.");
      }

      const jobs = todo.map((item, idx) => ({ item, target: signed.items![idx]! }));
      const uploaded: { key: string; driveFileId: string }[] = [];

      // Small worker pool: steady on mobile data, faster on wifi.
      let cursor = 0;
      const worker = async () => {
        while (cursor < jobs.length) {
          const { item, target } = jobs[cursor++]!;
          try {
            const mime = resolveMime(item.file.name, item.file.type) ?? "application/octet-stream";
            const driveFileId = await putToDrive(target.uploadUrl, item.file, mime, (p) => patch(item.key, { progress: p }));
            patch(item.key, { state: "verifying", progress: 1 });
            uploaded.push({ key: item.key, driveFileId });
          } catch (err) {
            patch(item.key, { state: "error", error: err instanceof Error ? err.message : "Upload failed" });
          }
        }
      };
      await Promise.all(Array.from({ length: Math.min(PARALLEL, jobs.length) }, worker));

      if (uploaded.length) {
        const doneRes = await fetch("/api/uploads/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            batchId: signed.batchId,
            driveFileIds: uploaded.map((u) => u.driveFileId),
          }),
        });
        const done = (await doneRes.json().catch(() => ({}))) as { results?: { driveFileId: string; status: string }[] };
        const byId = new Map(done.results?.map((r) => [r.driveFileId, r.status]));
        for (const u of uploaded) {
          const s = byId.get(u.driveFileId);
          if (s === "ready") patch(u.key, { state: "done" });
          else
            patch(u.key, {
              state: "error",
              error: s === "rejected" ? "This file didn't pass our safety check" : "We couldn't confirm this upload",
            });
        }
      }
    } catch (err) {
      todo.forEach((i) =>
        patch(i.key, { state: "error", error: err instanceof Error ? err.message : "Upload failed" }),
      );
    } finally {
      setBusy(false);
    }
  }

  // Summarise once the batch settles.
  useEffect(() => {
    if (busy || !items.length) return;
    const done = items.filter((i) => i.state === "done").length;
    const failed = items.filter((i) => i.state === "error").length;
    if (done && !failed && items.every((i) => i.state === "done")) {
      setNotice({
        tone: "success",
        text: `Thank you${guestName ? `, ${guestName.split(" ")[0]}` : ""}! ${done} ${done === 1 ? "memory has" : "memories have"} been shared with the couple.`,
      });
    } else if (failed && !items.some((i) => i.state === "queued" || i.state === "uploading" || i.state === "verifying")) {
      setNotice({ tone: "error", text: `${failed} file(s) didn't upload. You can try them again.` });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy]);

  const pendingCount = items.filter((i) => i.state === "queued" || i.state === "error").length;
  const allDone = items.length > 0 && items.every((i) => i.state === "done");
  const overall = items.length ? items.reduce((s, i) => s + (i.state === "done" ? 1 : i.progress), 0) / items.length : 0;

  const reset = () => {
    items.forEach((i) => i.preview && URL.revokeObjectURL(i.preview));
    setItems([]);
    setCaption("");
    setNotice(null);
  };

  return (
    <section id="memories" className="bg-ivory px-5 py-24 sm:px-6 sm:py-32">
      <SectionHeading eyebrow="Share Your Photos & Videos" title={<>Be part of <em className="text-gold-600">our memories</em></>}>
        <p>
          We would love to see the beautiful moments you captured during our special day. Share your pictures and
          videos with us so we can relive these memories together.
        </p>
      </SectionHeading>

      <Reveal className="mx-auto mt-14 max-w-3xl">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`relative flex flex-col items-center justify-center border border-dashed px-6 py-14 text-center transition ${
            dragging ? "border-wine-700 bg-wine-800/5" : "border-gold-500/60 bg-paper"
          }`}
        >
          <CloudUpload className="size-10 text-gold-600" strokeWidth={1} aria-hidden="true" />
          <p className="mt-4 font-display text-2xl text-wine-900">
            <span className="hidden sm:inline">Drag &amp; drop photos and videos here, or </span>
            <button type="button" onClick={() => inputRef.current?.click()} className="text-wine-700 underline decoration-gold-500 underline-offset-4">
              <span className="sm:hidden">Tap to choose photos &amp; videos</span>
              <span className="hidden sm:inline">browse your files</span>
            </button>
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            Photos up to {formatBytes(MAX_IMAGE_BYTES)}, videos up to {formatBytes(MAX_VIDEO_BYTES)}. Up to {MAX_FILES_PER_BATCH} files at a time.
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT_ATTR}
            className="sr-only"
            aria-label="Choose photos and videos"
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        <AnimatePresence>
          {items.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-8">
              <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5" aria-label="Selected files">
                {items.map((i) => (
                  <li key={i.key} className="group relative aspect-square overflow-hidden bg-sand">
                    {i.preview ? (
                      i.kind === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={i.preview} alt={i.file.name} className="h-full w-full object-cover" />
                      ) : (
                        <video src={i.preview} className="h-full w-full object-cover" muted playsInline preload="metadata" />
                      )
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center p-2 text-ink-soft">
                        {i.kind === "image" ? <ImageIcon className="size-6" strokeWidth={1} /> : <Film className="size-6" strokeWidth={1} />}
                        <span className="mt-1 line-clamp-2 text-center text-[0.65rem] break-all">{i.file.name}</span>
                      </div>
                    )}
                    {i.kind === "video" && i.preview && (
                      <Film className="absolute top-1.5 left-1.5 size-4 text-ivory drop-shadow" strokeWidth={1.5} aria-hidden="true" />
                    )}

                    {(i.state === "uploading" || i.state === "verifying") && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-wine-950/55 text-ivory">
                        {i.state === "verifying" ? (
                          <Loader2 className="size-5 animate-spin" />
                        ) : (
                          <span className="text-sm tabular-nums">{Math.round(i.progress * 100)}%</span>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-1 bg-ivory/20">
                          <div className="h-full bg-gold-400 transition-[width]" style={{ width: `${i.progress * 100}%` }} />
                        </div>
                      </div>
                    )}
                    {i.state === "done" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-forest/55 text-ivory">
                        <Check className="size-7" strokeWidth={1.5} aria-label="Uploaded" />
                      </div>
                    )}
                    {i.state === "error" && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-wine-900/75 p-2 text-center text-ivory" title={i.error}>
                        <AlertCircle className="size-5" strokeWidth={1.5} />
                        <span className="mt-1 line-clamp-3 text-[0.62rem] leading-tight">{i.error}</span>
                      </div>
                    )}
                    {(i.state === "queued" || i.state === "error") && !busy && (
                      <button
                        type="button"
                        onClick={() => remove(i.key)}
                        className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-ink/60 text-ivory hover:bg-ink"
                        aria-label={`Remove ${i.file.name}`}
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              {busy && (
                <div className="mt-6" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(overall * 100)} aria-label="Overall upload progress">
                  <div className="flex justify-between text-xs tracking-widest text-ink-soft uppercase">
                    <span>Uploading…</span>
                    <span className="tabular-nums">{Math.round(overall * 100)}%</span>
                  </div>
                  <div className="mt-2 h-1 bg-sand">
                    <div className="h-full bg-wine-700 transition-[width] duration-300" style={{ width: `${overall * 100}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-ink-soft">Please keep this page open until your upload finishes.</p>
                </div>
              )}

              {!allDone && (
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label htmlFor="guestName" className="field-label">Your name (optional)</label>
                    <input id="guestName" value={guestName} onChange={(e) => setGuestName(e.target.value)} maxLength={80} autoComplete="name" className="field" disabled={busy} />
                  </div>
                  <div>
                    <label htmlFor="caption" className="field-label">Caption (optional)</label>
                    <input id="caption" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={500} className="field" placeholder="e.g. The first dance!" disabled={busy} />
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {notice && (
          <p
            className={`mt-6 border-l-2 px-4 py-3 text-sm ${
              notice.tone === "success" ? "border-forest bg-forest/5 text-forest" : "border-wine-600 bg-wine-600/5 text-wine-700"
            }`}
            role={notice.tone === "error" ? "alert" : "status"}
          >
            {notice.text}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {allDone ? (
            <button type="button" className="btn-primary" onClick={reset}>
              Share more memories
            </button>
          ) : (
            pendingCount > 0 && (
              <button type="button" className="btn-primary" onClick={upload} disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Uploading
                  </>
                ) : items.some((i) => i.state === "error") ? (
                  `Retry ${pendingCount} file${pendingCount > 1 ? "s" : ""}`
                ) : (
                  `Upload ${pendingCount} file${pendingCount > 1 ? "s" : ""}`
                )}
              </button>
            )
          )}
        </div>
        <p className="mt-6 text-center text-xs text-ink-soft/80">
          Your uploads are saved privately to the couple&apos;s Google Drive. Only they can see them.
        </p>
      </Reveal>
    </section>
  );
}
