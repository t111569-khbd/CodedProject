import Link from "next/link";
import type { BarItem } from "./BarList";

/** Amounts over the years, oldest first. The years follow the direction of the page. */
export function YearColumns({ title, items, empty }: { title: string; items: BarItem[]; empty: string }) {
  const most = Math.max(1, ...items.map((x) => x.count));
  return (
    <section className="chart chart-wide">
      <h3>{title}</h3>
      {items.length === 0 && <p className="field-hint">{empty}</p>}
      <ol className="columns">
        {items.map(({ id, name, count, href }) => (
          <li key={id}>
            <Link className="column" href={href!} aria-label={`${name}: ${count}`}>
              <span className="column-space"><b>{count}</b><i className="bar" style={{ blockSize: `${(count / most) * 100}%` }} /></span>
              <span>{name}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
