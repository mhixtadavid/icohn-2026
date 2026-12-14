import Image from "next/image";
import { blurProps } from "@/lib/photo-blur";
import { wedding } from "@/content/wedding";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

export function DressCode() {
  return (
    <section id="dress-code" className="overflow-hidden bg-ivory px-6 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Dress Code" title={<>Colours <em className="text-gold-600">of the day</em></>} align="left">
            <p>
              We would love to see you dressed in the colours of our day. Wear any of them, or combine them in your
              own style.
            </p>
          </SectionHeading>

          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {wedding.colours.map((c, i) => (
              <Reveal as="li" key={c.name} delay={i * 0.08} className="text-center">
                <span
                  className="mx-auto block size-20 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08),0_14px_30px_-12px_rgb(0_0_0/0.35)] ring-1 ring-gold-500/40 ring-offset-4 ring-offset-ivory sm:size-24"
                  style={{ backgroundColor: c.hex }}
                  aria-hidden="true"
                />
                <span className="mt-4 block font-display text-xl text-wine-900">{c.name}</span>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={0.15} className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-4">
          <div className="relative mt-12 aspect-[3/4] overflow-hidden">
            <Image
              src="/photos/trad-bride-stairs.jpg"
              {...blurProps("/photos/trad-bride-stairs.jpg")}
              alt="Chinwe in burgundy lace"
              fill
              sizes="(min-width: 1024px) 14rem, 45vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-[3/4] overflow-hidden">
            <Image
              src="/photos/trad-groom-stairs.jpg"
              {...blurProps("/photos/trad-groom-stairs.jpg")}
              alt="Ogbonnaya in burgundy traditional attire"
              fill
              sizes="(min-width: 1024px) 14rem, 45vw"
              className="object-cover"
            />
          </div>
          <p className="col-span-2 mt-2 text-center font-display text-lg text-ink-soft italic">
            The couple in burgundy
          </p>
        </Reveal>
      </div>
    </section>
  );
}
