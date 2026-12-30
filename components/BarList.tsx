import Link from "next/link";

export type BarItem = { id: string; name: string; count: number; href?: string };

/** A chart of named amounts. Each value is printed beside its bar, so it also reads as a plain list. */
export function BarList({ title, items, empty }: { title: string; items: BarItem[]; empty: string }) {
  const most = Math.max(1, ...items.map((x) => x.count));
  return (
    <section className="chart">
      <h3>{title}</h3>
      {items.length === 0 && <p className="field-hint">{empty}</p>}
      <ul>
        {items.map(({ id, name, count, href }) => {
          const inside = (
            <>
              <span className="bar-name">{name}</span>
              <span className="bar-line"><i className="bar" style={{ inlineSize: `${(count / most) * 100}%` }} /><b>{count}</b></span>
            </>
          );
          return <li key={id}>{href ? <Link className="bar-row" href={href}>{inside}</Link> : <span className="bar-row">{inside}</span>}</li>;
        })}
      </ul>
    </section>
  );
}
