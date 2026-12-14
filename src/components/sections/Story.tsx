import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import { wedding } from "@/content/wedding";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

/** Placeholders are shown unless explicitly hidden, so the couple can see what's missing. */
const showPlaceholders = process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS !== "false";

function Placeholder({ what }: { what: string }) {
  return (
    <span className="inline-block border border-dashed border-gold-500/70 bg-gold-300/15 px-3 py-2 text-sm text-gold-600 not-italic">
      ✎ To be written by the couple: {what}
    </span>
  );
}

export function Story() {
  const { chapters, intro, messageToGuests } = wedding.story;
  const visible = chapters.filter((c) => c.body || showPlaceholders);

  return (
    <section id="story" className="bg-ivory px-6 py-24 sm:py-32">
      <SectionHeading eyebrow="Our Love Story" title={<>A journey <em className="text-gold-600">to forever</em></>}>
        <p>{intro}</p>
      </SectionHeading>

      <ol className="relative mx-auto mt-20 max-w-6xl">
        {/* the golden thread */}
        <div
          className="absolute top-0 bottom-0 left-5 w-px bg-linear-to-b from-transparent via-gold-500/50 to-transparent md:left-1/2"
          aria-hidden="true"
        />
        {visible.map((c, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={c.id} className="relative mb-20 pl-14 last:mb-0 md:pl-0">
              <span
                className="absolute top-2 left-5 size-3 -translate-x-1/2 rotate-45 border border-gold-500 bg-ivory md:left-1/2"
                aria-hidden="true"
              />
              <div className={`grid items-center gap-8 md:grid-cols-2 md:gap-20 ${flip ? "md:[&>*:first-child]:order-2" : ""}`}>
                <Reveal className={`${flip ? "md:pl-4" : "md:pr-4"}`}>
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Image
                      src={c.photo}
                      {...blurProps(c.photo)}
                      alt={c.photoAlt}
                      fill
                      sizes="(min-width: 768px) 45vw, 90vw"
                      className="object-cover object-[50%_30%] transition duration-[1.6s] ease-(--ease-silk) hover:scale-[1.04]"
                    />
                  </div>
                </Reveal>
                <Reveal delay={0.1} className={flip ? "md:text-right" : ""}>
                  <p className="eyebrow text-gold-600">{c.kicker}</p>
                  <h3 className="display mt-3 text-4xl text-wine-900 sm:text-5xl">{c.title}</h3>
                  <div className="mt-5 text-lg leading-relaxed text-ink-soft">
                    {c.body ? <p>{c.body}</p> : <Placeholder what={c.title.toLowerCase()} />}
                  </div>
                </Reveal>
              </div>
            </li>
          );
        })}
      </ol>

      {(messageToGuests || showPlaceholders) && (
        <Reveal className="mx-auto mt-24 max-w-3xl text-center">
          <p className="eyebrow text-gold-600">A note from us</p>
          <blockquote className="mt-6 font-display text-3xl leading-snug text-wine-900 italic sm:text-4xl">
            {messageToGuests ? <>&ldquo;{messageToGuests}&rdquo;</> : <Placeholder what="a short message to your guests" />}
          </blockquote>
          <p className="mt-6 font-display text-2xl text-gold-600 italic">
            {wedding.couple.first.name} &amp; {wedding.couple.second.name}
          </p>
        </Reveal>
      )}
    </section>
  );
}
