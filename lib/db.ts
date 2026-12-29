import { cache } from "react";
import { toDocs, toEntry, toTopic, type DocRow, type ListRow, type Lists } from "./library";
import type { Doc } from "./types";

/** Server only. Changes made in Supabase appear on the site after about a minute. */
const REFRESH_SECONDS = 60;
/** Rows asked for at a time, so that long documents still fit in the cache. */
const PAGE = 100;

async function readTable<T>(table: "documents" | "topics" | "job_titles"): Promise<T[]> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are missing. See README.md.");
  const rows: T[] = [];
  for (;;) {
    const response = await fetch(`${url}/rest/v1/${table}?select=*&order=id&limit=${PAGE}&offset=${rows.length}`, {
      headers: { apikey: key }, next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Supabase answered ${response.status} for ${table}`);
    const page: T[] = await response.json();
    rows.push(...page);
    if (page.length < PAGE) return rows;
  }
}

export const loadDocs = cache(async (): Promise<Doc[]> => toDocs(await readTable<DocRow>("documents")));

export const loadLists = cache(async (): Promise<Lists> => {
  const [jobs, topics] = await Promise.all([readTable<ListRow>("job_titles"), readTable<ListRow>("topics")]);
  return { jobs: jobs.map(toEntry), topics: topics.map(toTopic) };
});
