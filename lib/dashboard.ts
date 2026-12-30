import type { DocRow, Entry, Lists } from "./library.ts";
import { TYPES, type DocType } from "./types.ts";

/** The numbers on the admin page. `id` is what the bar stands for: a type, a year, a topic and so on. */
export type Bar = { id: string; count: number };
export type Need = "noEnglish" | "noTopic" | "noFile";
export const NEEDS: Need[] = ["noEnglish", "noTopic", "noFile"];
type User = { status: "active" | "frozen" | "suspended"; department: Entry };

/** The longest a list or a row of years gets. */
export const MOST = 8;
const LAST_YEARS = 10;

/** Counts each entry of a list. Biggest first, without the ones that are not used. */
const rank = (entries: Entry[], used: (string | null)[]): Bar[] => entries
  .map(({ id }) => ({ id, count: used.filter((x) => x === id).length }))
  .filter((x) => x.count).sort((a, b) => b.count - a.count).slice(0, MOST);

/** Every year from the first to the last, so that a year without documents shows as empty. */
function byYear(rows: DocRow[]): Bar[] {
  if (!rows.length) return [];
  const years = rows.map((x) => x.year);
  const last = Math.max(...years);
  const first = Math.max(Math.min(...years), last - LAST_YEARS + 1);
  return Array.from({ length: last - first + 1 }, (_, i) => ({ id: String(first + i), count: years.filter((x) => x === first + i).length }));
}

export function summarize({ rows, lists, users, departments, withFiles }: {
  rows: DocRow[]; lists: Lists; users: User[]; departments: Entry[]; withFiles: number[];
}) {
  const filed = new Set(withFiles);
  // Cancelled documents no longer apply, so they need no more work.
  const live = rows.filter((x) => x.status === "in_force");
  const missing: Record<Need, (x: DocRow) => boolean> = {
    noEnglish: (x) => !x.title_en || !x.body_en?.length || (!!x.memo_ar?.length && !x.memo_en?.length),
    noTopic: (x) => !x.topic_id,
    noFile: (x) => !filed.has(x.id),
  };
  return {
    inForce: live.length, cancelled: rows.length - live.length,
    frozen: users.filter((x) => x.status === "frozen").length, suspended: users.filter((x) => x.status === "suspended").length,
    types: TYPES.map((id: DocType) => ({ id, count: rows.filter((x) => x.type === id).length })),
    years: byYear(rows),
    topics: rank(lists.topics, rows.map((x) => x.topic_id)),
    jobs: rank(lists.jobs, rows.flatMap((x) => x.job_ids ?? [])),
    departments: rank(departments, users.map((x) => x.department.id)),
    needs: NEEDS.map((need) => ({ need, ids: live.filter(missing[need]).map((x) => x.id) })).filter((x) => x.ids.length),
  };
}
