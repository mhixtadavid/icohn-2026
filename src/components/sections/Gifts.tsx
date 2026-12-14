import QRCode from "qrcode";
import { wedding } from "@/content/wedding";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";
import { GiftsCopy } from "./GiftsCopy";

/**
 * Bank details with a QR code beside them. The QR holds the details as plain text: a phone
 * camera shows them ready to copy. It is not a NIBSS "NQR" payment code, so banking apps
 * won't open a transfer from it.
 */
export async function Gifts() {
  const gifts = wedding.gifts;
  if (!gifts) return null;

  const details = `${gifts.bank}\nAccount name: ${gifts.accountName}\nAccount number: ${gifts.accountNumber}`;
  const qrSvg = await QRCode.toString(details, {
    type: "svg",
    margin: 4, // the standard quiet zone, so cameras lock on reliably
    errorCorrectionLevel: "M",
    color: { dark: "#2a0a12", light: "#f8f3ea" },
  });
  // Crisp module edges: anti-aliased seams between squares make some scanners fail.
  const crispQr = qrSvg.replace("<svg ", '<svg shape-rendering="crispEdges" ');

  return (
    <section id="gifts" className="bg-wine-900 px-5 py-24 text-ivory sm:px-6 sm:py-32">
      <SectionHeading eyebrow="Gifts & Blessings" title={<>With <em className="text-gold-300">gratitude</em></>} tone="dark">
        <p>
          Your presence is the greatest gift of all. If you would like to bless us further, you can send a gift to the
          account below.
        </p>
      </SectionHeading>

      <Reveal className="mx-auto mt-14 grid max-w-3xl items-center gap-10 border border-gold-500/40 bg-wine-950/40 p-8 sm:p-10 md:grid-cols-[1fr_auto] md:gap-12">
        <div className="text-center md:text-left">
          <p className="eyebrow text-gold-300">
            {gifts.bank} · {gifts.currency}
          </p>
          <GiftsCopy
            accountNumber={gifts.accountNumber}
            accountName={gifts.accountName}
            allText={`${gifts.accountName}\n${gifts.accountNumber}\n${gifts.bank}`}
          />
        </div>

        <figure className="mx-auto flex flex-col items-center md:border-l md:border-gold-500/25 md:pl-12">
          <div
            className="size-44 bg-ivory [&>svg]:block [&>svg]:size-full"
            role="img"
            aria-label={`QR code containing the account details: ${gifts.bank}, ${gifts.accountName}, ${gifts.accountNumber}`}
            dangerouslySetInnerHTML={{ __html: crispQr }}
          />
          <figcaption className="eyebrow mt-4 text-[0.6rem] text-ivory/60">Scan for account details</figcaption>
        </figure>
      </Reveal>
    </section>
  );
}
