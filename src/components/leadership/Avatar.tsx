// Stand-in for a real photo. Replace with <Photo src=...> once photos are supplied.
export default function Avatar({ label, size = "md" }: { label: string; size?: "md" | "lg" }) {
  const s = size === "lg" ? "h-28 w-28 text-4xl sm:h-36 sm:w-36 sm:text-5xl" : "h-14 w-14 text-xl sm:h-16 sm:w-16 sm:text-2xl";
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br from-forest to-leaf font-display font-semibold text-marigold ring-4 ring-marigold/50 ${s}`}>
      {label[0]}
    </span>
  );
}
