"use client";

import { Check, Link2, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { coupleNames, wedding } from "@/content/wedding";
import { formatLongDate } from "@/lib/format";

const noop = () => () => {};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.43-9.43 2.52 0 4.89.98 6.67 2.77a9.36 9.36 0 0 1 2.76 6.67c0 5.2-4.23 9.42-9.44 9.42m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.6l6-1.57a11.3 11.3 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}

export function ShareButtons({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [copied, setCopied] = useState(false);
  const url = useSyncExternalStore(noop, () => window.location.origin, () => process.env.NEXT_PUBLIC_SITE_URL ?? "");
  const canNativeShare = useSyncExternalStore(noop, () => typeof navigator.share === "function", () => false);

  const message = `You're invited to celebrate ${coupleNames}'s wedding on ${formatLongDate(wedding.weddingDate)}! 💍 Details, RSVP and directions: ${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const share = () => navigator.share({ title: `${coupleNames} — Our Wedding`, text: message, url }).catch(() => {});

  const outline = tone === "dark" ? "text-gold-300" : "text-wine-900";

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn bg-[#1f7a4d] text-white hover:bg-[#19663f]"
      >
        <WhatsAppIcon className="size-4" /> Share on WhatsApp
      </a>
      <button type="button" onClick={copy} className={`btn-outline ${outline}`} aria-live="polite">
        {copied ? <Check className="size-4" /> : <Link2 className="size-4" strokeWidth={1.5} />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      {canNativeShare && (
        <button type="button" onClick={share} className={`btn-outline ${outline}`}>
          <Share2 className="size-4" strokeWidth={1.5} /> More
        </button>
      )}
    </div>
  );
}
