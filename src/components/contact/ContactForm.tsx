"use client";
import { useId, useState } from "react";

type Variant = "join" | "message";
type Channels = { email: string; whatsappNumber: string };

const interestsList = ["Community meetings", "Women Wing", "Youth Wing", "Welfare support", "Culture and language"];
const topics = ["General question", "Welfare", "Events and meetings", "Culture and language", "News or media", "Something else"];

const input = "w-full rounded-xl border border-forest/30 bg-white px-4 py-3 text-base text-ink placeholder:text-ink/50 focus:border-clay focus:outline-none focus:ring-2 focus:ring-clay/40";
const btn = "rounded-full px-6 py-3 text-center font-semibold transition";

export default function ContactForm({ variant, channels }: { variant: Variant; channels: Channels }) {
  const uid = useId();
  const id = (n: string) => `${uid}-${n}`;
  const [v, setV] = useState({ name: "", phone: "", email: "", area: "", topic: topics[0], message: "" });
  const [isNew, setIsNew] = useState(false);
  const [interests, setInterests] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const canSend = Boolean(channels.whatsappNumber || channels.email);

  function validate() {
    const e: Record<string, string> = {};
    if (!v.name.trim()) e.name = "Please enter your name.";
    if (variant === "join") {
      if (!v.phone.trim() && !v.email.trim()) e.phone = "Please give a phone number or an email so we can reach you.";
      if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = "That email address does not look right.";
      if (!consent) e.consent = "Please tick the box so we can contact you.";
    } else {
      if (!v.phone.trim() && !v.email.trim()) e.phone = "Please give a phone number or an email so we can reply.";
      if (v.message.trim().length < 10) e.message = "Please write a short message (at least a few words).";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function compose() {
    const lines: string[] = [];
    if (variant === "join") {
      lines.push("Hello, I would like to join the Mwaghavul community in Port Harcourt.", "");
      lines.push(`Name: ${v.name.trim()}`);
      if (v.phone.trim()) lines.push(`Phone: ${v.phone.trim()}`);
      if (v.email.trim()) lines.push(`Email: ${v.email.trim()}`);
      if (v.area.trim()) lines.push(`Area in Port Harcourt: ${v.area.trim()}`);
      lines.push(`New to Port Harcourt: ${isNew ? "Yes" : "No"}`);
      if (interests.length) lines.push(`Interested in: ${interests.join(", ")}`);
    } else {
      lines.push(`Topic: ${v.topic}`, `From: ${v.name.trim()}`);
      if (v.phone.trim()) lines.push(`Phone: ${v.phone.trim()}`);
      if (v.email.trim()) lines.push(`Email: ${v.email.trim()}`);
      lines.push("", v.message.trim());
    }
    return lines.join("\n");
  }

  async function run(action: "wa" | "mail" | "copy") {
    setStatus("");
    if (!validate()) {
      setStatus("Please fix the highlighted fields.");
      return;
    }
    const text = compose();
    if (action === "wa") {
      window.open(`https://wa.me/${channels.whatsappNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      setStatus("WhatsApp should open with your message ready. Press send there to finish.");
    } else if (action === "mail") {
      const subject = variant === "join" ? "Membership: Mwaghavul community, Port Harcourt" : `Message: ${v.topic}`;
      window.location.href = `mailto:${channels.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
      setStatus("Your email app should open with the message ready. Press send there to finish.");
    } else {
      try {
        await navigator.clipboard.writeText(text);
        setStatus("Message copied. Paste it into WhatsApp, SMS or email.");
      } catch {
        window.prompt("Copy your message", text);
      }
    }
  }

  const err = (k: string) => (errors[k] ? <p id={id(`${k}-err`)} role="alert" className="mt-1 text-sm font-medium text-clay-dark">{errors[k]}</p> : null);
  const aria = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? id(`${k}-err`) : undefined });
  const label = "mb-1 block text-sm font-semibold text-forest";
  const toggle = (list: string[], item: string) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); run(channels.whatsappNumber ? "wa" : channels.email ? "mail" : "copy"); }} className="space-y-5">
      <div>
        <label htmlFor={id("name")} className={label}>Full name</label>
        <input id={id("name")} autoComplete="name" value={v.name} onChange={set("name")} className={input} {...aria("name")} />
        {err("name")}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("phone")} className={label}>Phone or WhatsApp number</label>
          <input id={id("phone")} type="tel" autoComplete="tel" inputMode="tel" value={v.phone} onChange={set("phone")} className={input} {...aria("phone")} />
          {err("phone")}
        </div>
        <div>
          <label htmlFor={id("email")} className={label}>Email <span className="font-normal text-ink/60">(optional)</span></label>
          <input id={id("email")} type="email" autoComplete="email" value={v.email} onChange={set("email")} className={input} {...aria("email")} />
          {err("email")}
        </div>
      </div>

      {variant === "join" ? (
        <>
          <div>
            <label htmlFor={id("area")} className={label}>Area in Port Harcourt <span className="font-normal text-ink/60">(optional)</span></label>
            <input id={id("area")} value={v.area} onChange={set("area")} placeholder="For example: Rumuokoro" className={input} />
          </div>
          <label className="flex items-start gap-3 text-base">
            <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
            <span>I am new to Port Harcourt</span>
          </label>
          <fieldset>
            <legend className={label}>I am interested in <span className="font-normal text-ink/60">(optional)</span></legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {interestsList.map((i) => (
                <label key={i} className="flex items-start gap-3 text-base">
                  <input type="checkbox" checked={interests.includes(i)} onChange={() => setInterests(toggle(interests, i))} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
                  <span>{i}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label className="flex items-start gap-3 text-base">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" {...aria("consent")} />
              <span>I agree that community leaders may contact me about the community. My details will be used only for that.</span>
            </label>
            {err("consent")}
          </div>
        </>
      ) : (
        <>
          <div>
            <label htmlFor={id("topic")} className={label}>Topic</label>
            <select id={id("topic")} value={v.topic} onChange={set("topic")} className={input}>
              {topics.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={id("message")} className={label}>Your message</label>
            <textarea id={id("message")} rows={5} value={v.message} onChange={set("message")} className={input} {...aria("message")} />
            {err("message")}
          </div>
        </>
      )}

      {!canSend && (
        <p className="rounded-xl border-2 border-dashed border-clay/40 bg-clay/5 p-4 text-sm text-ink/75">
          Sending from this page switches on once the community&apos;s WhatsApp number or email is added. Until then you can copy your message and send it yourself.
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {channels.whatsappNumber && <button type="button" onClick={() => run("wa")} className={`${btn} bg-clay text-white hover:bg-clay-dark`}>Send on WhatsApp</button>}
        {channels.email && <button type="button" onClick={() => run("mail")} className={`${btn} border border-forest/30 text-forest hover:bg-forest/5`}>Send by email</button>}
        <button type="button" onClick={() => run("copy")} className={`${btn} border border-forest/30 text-forest hover:bg-forest/5`}>Copy message</button>
      </div>
      <p role="status" aria-live="polite" className="min-h-6 text-sm font-medium text-forest">{status}</p>
    </form>
  );
}
