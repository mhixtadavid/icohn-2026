import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import Link from "next/link";
import { wedding } from "@/content/wedding";
import { formatLongDate, formatShortDate } from "@/lib/format";
import { Ornament } from "../ui/Ornament";
import { Reveal } from "../ui/Reveal";
import { ShareButtons } from "../ShareButtons";
import { navLinks } from "@/content/nav";

export function Closing() {
  const year = new Date(wedding.weddingDate).getFullYear();
  return (
    <>
      <section id="share" className="bg-sand/60 px-6 py-20 text-center">
        <Reveal>
          <p className="eyebrow text-gold-600">Spread the joy</p>
          <h2 className="display mt-4 text-4xl text-wine-900 sm:text-5xl">Share our celebration</h2>
          <p className="mx-auto mt-4 max-w-lg text-ink-soft">Send this invitation to family and friends in one tap.</p>
          <div className="mt-8">
            <ShareButtons />
          </div>
        </Reveal>
      </section>

      <section className="relative isolate overflow-hidden bg-wine-950 text-ivory">
        <Image
          src={wedding.closing.photo}
          {...blurProps(wedding.closing.photo)}
          alt="Chinwe and Ogbonnaya in burgundy traditional attire"
          fill
          sizes="100vw"
          className="-z-10 object-cover object-[50%_30%] opacity-45"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-wine-950/70 via-wine-950/40 to-wine-950" />
        <Reveal className="mx-auto flex min-h-[85svh] max-w-3xl flex-col items-center justify-center px-6 py-28 text-center">
          <Ornament tone="ivory" />
          <p className="mt-10 font-display text-3xl leading-snug italic sm:text-[2.6rem]">&ldquo;{wedding.closing.message}&rdquo;</p>
          <p className="display mt-12 text-[clamp(2.75rem,11vw,4.5rem)]">
            <span className="inline-block">{wedding.couple.first.name}</span>
            <span className="mx-3 text-[0.6em] text-gold-400 italic">&amp;</span>
            <span className="inline-block">{wedding.couple.second.name}</span>
          </p>
          <p className="eyebrow mt-6 text-gold-300">{formatLongDate(wedding.weddingDate)}</p>
        </Reveal>
      </section>

      <footer className="bg-wine-950 px-6 pt-4 pb-10 text-ivory/70">
        <div className="mx-auto max-w-6xl border-t border-ivory/10 pt-10">
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
            <div className="text-center md:text-left">
              <p className="font-display text-2xl text-ivory italic">
                {wedding.couple.first.name} &amp; {wedding.couple.second.name}
              </p>
              <p className="eyebrow mt-1 text-[0.62rem] text-gold-300">
                {formatShortDate(wedding.weddingDate)}
                {wedding.hashtag && <> · {wedding.hashtag}</>}
              </p>
            </div>
            <nav aria-label="Footer">
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="eyebrow text-[0.6rem] transition hover:text-ivory">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="text-center text-sm md:text-right">
              <p className="eyebrow text-[0.6rem] text-gold-300">RSVP &amp; enquiries</p>
              <p className="mt-1">
                {wedding.rsvp.phones.map((p, i) => (
                  <span key={p}>
                    <a href={`tel:${p}`} className="hover:text-ivory">
                      {p}
                    </a>
                    {i < wedding.rsvp.phones.length - 1 && " · "}
                  </span>
                ))}
              </p>
              {wedding.social.length > 0 && (
                <p className="mt-2 space-x-4">
                  {wedding.social.map((s) => (
                    <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-ivory">
                      {s.label}
                    </a>
                  ))}
                </p>
              )}
            </div>
          </div>
          <p className="mt-10 text-center text-xs text-ivory/40">
            © {year} {wedding.couple.first.fullName} &amp; {wedding.couple.second.fullName}. Made with love.
          </p>
          <p className="mt-2 text-center text-xs text-ivory/40">
            <Link href="/privacy" className="hover:text-ivory/70">
              Privacy
            </Link>
            {" · "}
            <Link href="/terms" className="hover:text-ivory/70">
              Terms
            </Link>
          </p>
          {wedding.music.credit && (
            <p className="mt-2 text-center text-[0.65rem] text-ivory/30">
              <a href={wedding.music.credit.href} target="_blank" rel="noopener noreferrer" className="hover:text-ivory/60">
                {wedding.music.credit.text}
              </a>
            </p>
          )}
        </div>
      </footer>
    </>
  );
}
