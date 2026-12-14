import { IntroGate, introGateScript } from "@/components/IntroGate";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/sections/Hero";
import { Invitation } from "@/components/sections/Invitation";
import { Story } from "@/components/sections/Story";
import { Events } from "@/components/sections/Events";
import { DressCode } from "@/components/sections/DressCode";
import { Gallery } from "@/components/sections/Gallery";
import { Rsvp } from "@/components/sections/Rsvp";
import { UploadPortal } from "@/components/sections/UploadPortal";
import { Gifts } from "@/components/sections/Gifts";
import { Closing } from "@/components/sections/Closing";
import { coupleNames, wedding } from "@/content/wedding";
import { siteUrl } from "@/lib/site";

export default function Home() {
  const ceremony = wedding.events.find((e) => e.id === "ceremony");
  const jsonLd = ceremony?.start && ceremony.venue
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: `${coupleNames} — ${ceremony.title}`,
        startDate: ceremony.start,
        endDate: ceremony.end ?? undefined,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: {
          "@type": "Place",
          name: ceremony.venue.name,
          address: { "@type": "PostalAddress", streetAddress: ceremony.venue.address, addressCountry: "NG" },
        },
        image: [`${siteUrl()}/og.jpg`],
        description: ceremony.description,
      }
    : null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introGateScript }} />
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      )}
      <a href="#main" className="sr-only z-[200] bg-ivory p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <IntroGate />
      <Nav />
      <main id="main">
        <Hero />
        <Invitation />
        <Story />
        <Events />
        <DressCode />
        <Gallery />
        <Rsvp requiresCode={Boolean(process.env.RSVP_INVITE_CODE)} />
        <Gifts />
        <UploadPortal />
      </main>
      <Closing />
    </>
  );
}
