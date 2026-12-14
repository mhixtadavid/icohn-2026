"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { enabledEvents, wedding } from "@/content/wedding";
import { formatLongDate } from "@/lib/format";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; attending: boolean; name: string }
  | { kind: "error"; message: string };

export function Rsvp({ requiresCode }: { requiresCode: boolean }) {
  const events = enabledEvents();
  const [attending, setAttending] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<string[]>(events.map((e) => e.id));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const maxGuests = wedding.rsvp.maxAdditionalGuests;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const local: Record<string, string> = {};
    if (attending === null) local.attending = "Please let us know if you can attend";
    if (attending && selected.length === 0) local.events = "Please choose at least one event";
    if (Object.keys(local).length) {
      setErrors(local);
      return;
    }

    const payload = {
      fullName: String(form.get("fullName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      attending,
      events: attending ? selected : [],
      additionalGuests: Number(form.get("additionalGuests") ?? 0),
      note: String(form.get("note") ?? ""),
      inviteCode: requiresCode ? String(form.get("inviteCode") ?? "") : undefined,
      website: String(form.get("website") ?? ""),
    };

    setErrors({});
    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok || !data.ok) {
        setErrors(data.fieldErrors ?? {});
        setStatus({ kind: "error", message: data.error ?? "Something went wrong. Please try again." });
        return;
      }
      setStatus({
        kind: "success",
        attending: Boolean(attending),
        name: payload.fullName.split(" ")[0] ?? "",
      });
    } catch {
      setStatus({ kind: "error", message: "We couldn't reach the server. Please check your connection and try again." });
    }
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-2 text-sm text-wine-600" role="alert">
        {errors[k]}
      </p>
    ) : null;

  return (
    <section id="rsvp" className="grain bg-paper px-5 py-24 sm:px-6 sm:py-32">
      <SectionHeading eyebrow="Kindly Respond" title={<>Will you <em className="text-gold-600">join us?</em></>}>
        <p>
          Your presence would mean the world to us.
          {wedding.rsvp.deadline && <> Please respond by {formatLongDate(wedding.rsvp.deadline)}.</>}
        </p>
      </SectionHeading>

      <Reveal className="mx-auto mt-14 max-w-2xl">
        <AnimatePresence mode="wait">
          {status.kind === "success" ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-gold-500/40 bg-ivory px-8 py-14 text-center"
              role="status"
            >
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-wine-800 text-gold-300">
                <Check className="size-7" strokeWidth={1.5} />
              </span>
              <h3 className="display mt-6 text-4xl text-wine-900">
                {status.attending ? `Thank you, ${status.name}!` : `We'll miss you, ${status.name}`}
              </h3>
              <p className="mx-auto mt-4 max-w-md text-ink-soft">
                {status.attending
                  ? "Your RSVP has been received. We can't wait to celebrate with you."
                  : "Thank you for letting us know. You'll be in our hearts on the day."}
              </p>
              <button type="button" className="btn-outline mt-8 text-wine-900" onClick={() => setStatus({ kind: "idle" })}>
                Edit response
              </button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={onSubmit} noValidate className="space-y-8" exit={{ opacity: 0 }}>
              <fieldset>
                <legend className="field-label">Will you attend?</legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {[
                    { v: true, label: "Joyfully accept" },
                    { v: false, label: "Regretfully decline" },
                  ].map((o) => (
                    <button
                      key={o.label}
                      type="button"
                      onClick={() => setAttending(o.v)}
                      aria-pressed={attending === o.v}
                      className={`min-h-14 border px-4 font-display text-xl transition ${
                        attending === o.v
                          ? "border-wine-800 bg-wine-800 text-ivory"
                          : "border-ink/20 text-wine-900 hover:border-wine-700"
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
                {err("attending")}
              </fieldset>

              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className="field-label">Full name *</label>
                  <input id="fullName" name="fullName" required autoComplete="name" className="field" aria-invalid={!!errors.fullName} aria-describedby={errors.fullName ? "fullName-error" : undefined} />
                  {err("fullName")}
                </div>
                <div>
                  <label htmlFor="phone" className="field-label">Phone number *</label>
                  <input id="phone" name="phone" type="tel" required autoComplete="tel" inputMode="tel" placeholder="0803 000 0000" className="field" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-error" : undefined} />
                  {err("phone")}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="field-label">Email (optional)</label>
                <input id="email" name="email" type="email" autoComplete="email" className="field" aria-invalid={!!errors.email} />
                {err("email")}
              </div>

              <AnimatePresence initial={false}>
                {attending && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-8 overflow-hidden"
                  >
                    {events.length > 1 && (
                      <fieldset>
                        <legend className="field-label">Which events will you attend?</legend>
                        <div className="mt-3 space-y-2">
                          {events.map((ev) => (
                            <label key={ev.id} className="flex min-h-12 cursor-pointer items-center gap-4 border border-ink/15 px-4 transition hover:border-wine-700 has-[:checked]:border-wine-700 has-[:checked]:bg-wine-800/5">
                              <input
                                type="checkbox"
                                className="size-4 accent-wine-800"
                                checked={selected.includes(ev.id)}
                                onChange={(e) =>
                                  setSelected((s) => (e.target.checked ? [...s, ev.id] : s.filter((x) => x !== ev.id)))
                                }
                              />
                              <span className="font-display text-lg text-wine-900">{ev.title}</span>
                            </label>
                          ))}
                        </div>
                        {err("events")}
                      </fieldset>
                    )}
                    {maxGuests > 0 && (
                      <div>
                        <label htmlFor="additionalGuests" className="field-label">Guests accompanying you</label>
                        <select id="additionalGuests" name="additionalGuests" className="field" defaultValue="0">
                          {Array.from({ length: maxGuests + 1 }, (_, n) => (
                            <option key={n} value={n}>
                              {n === 0 ? "Just me" : `${n} additional guest${n > 1 ? "s" : ""}`}
                            </option>
                          ))}
                        </select>
                        {err("additionalGuests")}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {requiresCode && (
                <div>
                  <label htmlFor="inviteCode" className="field-label">Invitation code *</label>
                  <input id="inviteCode" name="inviteCode" autoComplete="off" autoCapitalize="characters" className="field uppercase" aria-invalid={!!errors.inviteCode} />
                  {err("inviteCode")}
                </div>
              )}

              <div>
                <label htmlFor="note" className="field-label">A note for the couple (optional)</label>
                <textarea id="note" name="note" rows={3} maxLength={1000} className="field resize-none" placeholder="Wishes, dietary needs, anything we should know" />
              </div>

              {/* Honeypot for bots: hidden from people and screen readers. */}
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              {status.kind === "error" && (
                <p className="border-l-2 border-wine-600 bg-wine-600/5 px-4 py-3 text-sm text-wine-700" role="alert">
                  {status.message}
                </p>
              )}

              <div className="flex flex-col items-center gap-6 pt-2 sm:flex-row sm:justify-between">
                <button type="submit" className="btn-primary w-full sm:w-auto" disabled={status.kind === "submitting"}>
                  {status.kind === "submitting" ? (
                    <>
                      <Loader2 className="size-4 animate-spin" /> Sending…
                    </>
                  ) : (
                    "Send RSVP"
                  )}
                </button>
                <p className="flex items-center gap-2 text-sm text-ink-soft">
                  <Phone className="size-4 text-gold-600" strokeWidth={1.5} aria-hidden="true" />
                  Or call:{" "}
                  {wedding.rsvp.phones.map((p, i) => (
                    <span key={p}>
                      <a href={`tel:${p}`} className="underline decoration-gold-500/50 underline-offset-4 hover:text-wine-800">
                        {p}
                      </a>
                      {i < wedding.rsvp.phones.length - 1 && ","}
                    </span>
                  ))}
                </p>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </Reveal>
    </section>
  );
}
