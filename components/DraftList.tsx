"use client";
import Link from "next/link";
import { t } from "@/lib/dictionary";
import { sourceName } from "@/lib/draft";
import { formatDate } from "@/lib/format";
import { useDrafts } from "@/lib/saved";
import type { Lang } from "@/lib/types";
import { useAccountId } from "./AccountProvider";

/** The user's unfinished documents, newest first. */
export function DraftList({ lang }: { lang: Lang }) {
  const d = t(lang);
  const drafts = useDrafts(useAccountId());
  if (!drafts.length) return null;
  return (
    <section className="block">
      <h2>{d.drafts}</h2>
      <ul className="rows">
        {drafts.map((x) => (
          <li key={x.id} className="row draft-row">
            <Link href={`/${lang}/drafts/${x.id}`} dir="auto">{x.title || d.draftNoTitle}</Link>
            <span>{d.draftKinds[x.kind]} · {d.draftFrom(sourceName(x.source, lang))} · {formatDate(new Date(x.updated).toISOString().slice(0, 10), lang)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
