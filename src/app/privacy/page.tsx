import type { Metadata } from "next";
import { ContactLine, LegalPage } from "@/components/legal/LegalPage";
import { coupleNames } from "@/content/wedding";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How the ${coupleNames} wedding website handles your information.`,
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="14 December 2026">
      <p>
        This website was made for the wedding of {coupleNames}. It is a personal, non-commercial site. This policy
        explains what information it collects from guests and what happens to it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>RSVPs:</strong> your name, phone number, email address (if you give one), whether you are attending,
          the number of guests, and any note you write.
        </li>
        <li>
          <strong>Photos and videos you upload:</strong> the files themselves, your name (if you give one), your caption,
          and the original file name.
        </li>
      </ul>
      <p>
        We do not use analytics, advertising or tracking cookies. The site stores two small settings in your browser for
        the current visit only: whether you have opened the invitation, and whether you paused the music.
      </p>

      <h2>Where it goes</h2>
      <p>
        RSVPs are saved to a private Google Sheet, and uploads to a private Google Drive folder, both owned by the
        couple. Only the couple (and anyone they choose to share them with) can see them. The website itself keeps no
        copy and has no database.
      </p>
      <p>
        The site connects to the couple&apos;s Google account with Google&apos;s limited &ldquo;drive.file&rdquo; permission,
        which only lets it see the files it creates. It cannot read anything else in their Drive. The website&apos;s use
        of information received from Google APIs adheres to the{" "}
        <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">
          Google API Services User Data Policy
        </a>
        , including the Limited Use requirements.
      </p>

      <h2>How it is used</h2>
      <p>
        Only to plan the wedding (numbers, seating, contacting guests about the day) and so the couple can keep the
        memories guests share. It is never sold, never used for marketing, and never shared with anyone else.
      </p>

      <h2>Other services</h2>
      <p>
        The site is hosted by Render, whose servers keep short-lived technical logs (such as IP addresses) to run and
        protect the site. The venue map is provided by Google Maps, under Google&apos;s own privacy policy.
      </p>

      <h2>How long we keep it</h2>
      <p>
        The couple keep RSVPs and shared photos as long as they wish, as a record of their wedding. If you would like
        something you sent removed, contact them and they will delete it.
      </p>

      <h2>Contact</h2>
      <p>
        For any question or removal request, call <ContactLine />.
      </p>
    </LegalPage>
  );
}
