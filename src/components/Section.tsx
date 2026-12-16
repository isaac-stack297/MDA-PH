import Link from "next/link";
import Icon from "./Icon";
import Reveal from "./Reveal";

export type Tone = "sand" | "paper" | "forest" | "blush" | "dusk";

const tones: Record<Tone, { bg: string; fill: string; dark: boolean }> = {
  sand: { bg: "bg-sand", fill: "text-sand", dark: false },
  paper: { bg: "bg-paper", fill: "text-paper", dark: false },
  blush: { bg: "bg-blush", fill: "text-blush", dark: false },
  forest: { bg: "bg-forest-deep text-sand", fill: "text-forest-deep", dark: true },
  dusk: { bg: "bg-dusk text-sand", fill: "text-dusk", dark: true },
};

export function Section({ id, tone = "sand", title, eyebrow, action, children }: {
  id?: string; tone?: Tone; title?: string; eyebrow?: string;
  action?: { href: string; label: string }; children: React.ReactNode;
}) {
  const t = tones[tone];
  return (
    <section id={id} className={`relative scroll-mt-20 ${t.bg} ${t.dark ? "" : "on-light"}`}>
      <svg aria-hidden viewBox="0 0 1200 60" preserveAspectRatio="none" className={`wave pointer-events-none absolute inset-x-0 top-0 h-5 w-full -translate-y-[calc(100%-1px)] sm:h-8 ${t.fill}`}>
        <path fill="currentColor" d="M0 60V32C140 6 290 0 440 20s300 40 450 16 210-28 310-14v38z" />
      </svg>
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        {(title || eyebrow) && (
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              {eyebrow && (
                <p className={`mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] ${t.dark ? "text-marigold" : "text-clay"}`}>
                  <span aria-hidden className="h-0.5 w-6 rounded-full bg-current" />{eyebrow}
                </p>
              )}
              {title && <h2 className={`text-balance text-3xl leading-tight sm:text-4xl lg:text-5xl ${t.dark ? "text-sand" : "text-forest"}`}>{title}</h2>}
              {title && <span aria-hidden className="mt-4 block h-1 w-14 rounded-full bg-marigold" />}
            </div>
            {action && (
              <Link href={action.href} className={`ulink shrink-0 pb-1 text-sm font-semibold ${t.dark ? "text-marigold" : "text-clay-dark"}`}>{action.label} →</Link>
            )}
          </div>
        )}
        <Reveal>{children}</Reveal>
      </div>
    </section>
  );
}

// Dashed box = content still to come from the community.
export function Placeholder({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex gap-3 rounded-2xl border-2 border-dashed border-clay/50 bg-white/60 p-5 text-ink/75 ${className}`}>
      <Icon name="edit" className="mt-0.5 h-5 w-5 shrink-0 text-clay" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
