import Link from "next/link";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Morph } from "./Morph";

export const MANAGED = ["documents", "users", "topics", "job-titles", "departments"] as const;
export type Managed = (typeof MANAGED)[number];

/** The top of every admin screen, with a link to each one. */
export function ManageHeading({ lang, current }: { lang: Lang; current: Managed }) {
  const d = t(lang);
  return (
    <header className="page-heading">
      <Morph name="page-title"><h1>{d.managed[current]}</h1></Morph>
      <nav className="tabs" aria-label={d.manage}>
        <Link className="tab tab-link" href={`/${lang}/manage`}>{d.manageHome}</Link>
        {MANAGED.map((key) => <Link key={key} className="tab tab-link" href={`/${lang}/manage/${key}`} aria-current={key === current ? "page" : undefined}>{d.managed[key]}</Link>)}
      </nav>
    </header>
  );
}
