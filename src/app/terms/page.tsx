import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, LegalPage } from "@/components/legal/LegalPage";
import { coupleNames } from "@/content/wedding";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: `Terms of use for the ${coupleNames} wedding website.`,
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="14 December 2026">
      <p>
        This is a personal website for the wedding of {coupleNames}, provided free to their guests. By using it you
        agree to these simple terms.
      </p>

      <h2>Sharing photos and videos</h2>
      <ul>
        <li>Only upload photos and videos you took yourself, or have permission to share.</li>
        <li>Nothing offensive, unlawful or unrelated to the celebration.</li>
        <li>
          By uploading, you allow the couple to keep, view and share your photos and videos with family and friends as
          part of their wedding memories. You still own them.
        </li>
        <li>The couple may remove anything at their discretion.</li>
      </ul>

      <h2>RSVPs</h2>
      <p>Please give accurate details so the couple can plan the day. Event details may change; the couple will let guests know.</p>

      <h2>Fair use</h2>
      <p>Do not try to misuse, overload or break into the website. Uploads and RSVPs are limited to prevent abuse.</p>

      <h2>No warranty</h2>
      <p>
        The site is offered as it is, as a courtesy. We do our best to keep it working, but cannot promise it will
        always be available or error-free.
      </p>

      <h2>Your information</h2>
      <p>
        See the <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Contact</h2>
      <p>
        Call <ContactLine />.
      </p>
    </LegalPage>
  );
}
