import type { Doc, DocPart, DocType, Text } from "./types.ts";
import { docKey } from "./types.ts";

export type Entry = Text & { id: string };
export type Topic = Entry & { keywords: string[] };
/** Job titles and topics, used by search, filters and PDF reading. */
export type Lists = { jobs: Entry[]; topics: Topic[] };

export const NO_LISTS: Lists = { jobs: [], topics: [] };
export const byId = <T extends Entry>(list: T[], id: string) => list.find((x) => x.id === id);

/** Rows as they are stored in Supabase. */
export type ListRow = { id: string; name_ar: string; name_en: string | null; keywords?: string[] | null };
export type DocRow = {
  id: number; type: DocType; number: string; year: number; status: "in_force" | "cancelled";
  issue_date: string | null; reference: string | null; topic_id: string | null;
  job_ids: string[] | null; related_ids: number[] | null;
  title_ar: string; title_en: string | null;
  body_ar: string[]; body_en: string[] | null;
  memo_ar: string[] | null; memo_en: string[] | null;
};

/** A name without English is shown in Arabic. */
export const toEntry = (row: ListRow): Entry => ({ id: row.id, ar: row.name_ar, en: row.name_en || row.name_ar });
export const toTopic = (row: ListRow): Topic => ({ ...toEntry(row), keywords: row.keywords ?? [] });

/** Turn rows into documents. Text without English falls back to Arabic, and `noEnglish` says which parts did. */
export function toDocs(rows: DocRow[]): Doc[] {
  const keys = new Map(rows.map((r) => [r.id, docKey({ type: r.type, id: `${r.number}-${r.year}` })]));
  return rows.map((r) => {
    const noEnglish: DocPart[] = [];
    if (!r.title_en) noEnglish.push("title");
    if (!r.body_en?.length) noEnglish.push("body");
    if (r.memo_ar?.length && !r.memo_en?.length) noEnglish.push("memo");
    return {
      id: `${r.number}-${r.year}`, type: r.type, number: r.number, year: String(r.year), date: r.issue_date ?? "",
      reference: r.reference ?? "", topic: r.topic_id ?? "", jobs: r.job_ids ?? [],
      related: (r.related_ids ?? []).flatMap((id) => keys.get(id) ?? []),
      cancelled: r.status === "cancelled",
      title: { ar: r.title_ar, en: r.title_en || r.title_ar },
      body: { ar: r.body_ar, en: r.body_en?.length ? r.body_en : r.body_ar },
      ...(r.memo_ar?.length ? { memo: { ar: r.memo_ar, en: r.memo_en?.length ? r.memo_en : r.memo_ar } } : {}),
      ...(noEnglish.length ? { noEnglish } : {}),
    };
  });
}
