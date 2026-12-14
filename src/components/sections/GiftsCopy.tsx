"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

/** Account number + "copy all" button: the only interactive part of the gifts card. */
export function GiftsCopy({
  accountNumber,
  accountName,
  allText,
}: {
  accountNumber: string;
  accountName: string;
  allText: string;
}) {
  const [copied, setCopied] = useState<"number" | "all" | null>(null);

  const copy = async (what: "number" | "all") => {
    await copyText(what === "number" ? accountNumber : allText);
    setCopied(what);
    setTimeout(() => setCopied(null), 2200);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => copy("number")}
        className="group mt-6 inline-flex items-center gap-3"
        aria-label={`Copy account number ${accountNumber}`}
      >
        <span className="font-sans text-4xl font-light tracking-[0.14em] tabular-nums lining-nums sm:text-[2.6rem]">
          {accountNumber}
        </span>
        {copied === "number" ? (
          <Check className="size-5 shrink-0 text-gold-300" strokeWidth={1.5} />
        ) : (
          <Copy className="size-5 shrink-0 text-gold-300/70 transition group-hover:text-gold-300" strokeWidth={1.5} />
        )}
      </button>
      <p className="mt-4 font-display text-2xl text-ivory/90 italic">{accountName}</p>

      <button type="button" onClick={() => copy("all")} className="btn-gold mt-8 w-full sm:w-auto" aria-live="polite">
        {copied === "all" ? <Check className="size-4" /> : <Copy className="size-4" strokeWidth={1.5} />}
        {copied === "all" ? "Copied" : "Copy account details"}
      </button>
      <p className="mt-4 text-xs text-ivory/50" role="status">
        {copied === "number" ? "Account number copied" : "Tap the number to copy it"}
      </p>
    </>
  );
}
