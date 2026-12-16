// "On this page" jump links, shown under the banner.
export default function Toc({ items }: { items: string[][] }) {
  return (
    <nav aria-label="On this page" className="on-light border-b border-forest/10 bg-sand">
      <ul className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-4 sm:px-6">
        {items.map(([id, label]) => (
          <li key={id} className="shrink-0">
            <a href={`#${id}`} className="block rounded-full border border-forest/20 bg-paper px-4 py-2 text-sm font-semibold text-forest shadow-sm transition hover:-translate-y-0.5 hover:border-forest hover:bg-forest hover:text-sand">{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
