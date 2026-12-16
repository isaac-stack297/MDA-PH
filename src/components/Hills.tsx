// Layered Plateau skyline, original artwork. Colours come from Tailwind text-* classes.
export default function Hills({ className = "", back = "text-white/10", mid = "text-white/15", front = "text-sand" }: { className?: string; back?: string; mid?: string; front?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1200 240" preserveAspectRatio="none" className={className}>
      <path className={back} fill="currentColor" d="M0 240V120c70-50 130-70 210-30s120 10 190-40 150-40 230 8 130 50 210 6 130-40 210-4 100 30 150 6v94z" />
      <path className={mid} fill="currentColor" d="M0 240V158c80-40 160-46 240-8s150 18 230-24 160-30 240 10 150 30 230-8 80-20 60-10v122z" />
      <path className={front} fill="currentColor" d="M0 240v-52c90-34 170-30 260 6s170 14 260-26 190-34 280 8 170 24 400-34v98z" />
    </svg>
  );
}
