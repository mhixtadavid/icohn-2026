import Link from "next/link";
import type { ReactNode } from "react";
import { wedding } from "@/content/wedding";

/** Plain, readable layout for the privacy policy and terms pages. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-ivory px-5 py-16 text-wine-950 sm:px-6 sm:py-24">
      <article className="mx-auto max-w-2xl">
        <Link href="/" className="eyebrow text-wine-700 hover:text-wine-900">
          ← {wedding.couple.first.name} &amp; {wedding.couple.second.name}
        </Link>
        <h1 className="display mt-8 text-5xl sm:text-6xl">{title}</h1>
        <p className="mt-3 text-sm text-wine-950/60">Last updated {updated}</p>
        <div className="mt-10 space-y-6 leading-relaxed text-wine-950/85 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-12 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:text-wine-900 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          {children}
        </div>
      </article>
    </main>
  );
}

export function ContactLine() {
  return (
    <>
      {wedding.rsvp.phones.map((p, i) => (
        <span key={p}>
          <a href={`tel:${p}`}>{p}</a>
          {i < wedding.rsvp.phones.length - 1 && " or "}
        </span>
      ))}
    </>
  );
}
