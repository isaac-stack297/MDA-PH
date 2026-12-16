"use client";
import { useState } from "react";

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = () => window.location.href;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url());
    }
  }

  function whatsapp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${url()}`)}`, "_blank", "noopener,noreferrer");
  }

  const btn = "rounded-full border border-forest/25 px-5 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest/5";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-semibold text-ink/70">Share</span>
      <button type="button" onClick={whatsapp} className={btn}>WhatsApp</button>
      <button type="button" onClick={copy} className={btn} aria-live="polite">{copied ? "Link copied" : "Copy link"}</button>
    </div>
  );
}
