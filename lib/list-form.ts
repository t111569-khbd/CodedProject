import type { ListRow } from "./library.ts";
import { fold } from "./text.ts";

/** Rules for the lists that admins manage. The names are also the addresses of the screens. */
export type ListName = "topics" | "job-titles" | "departments";
export const TABLE_OF = { topics: "topics", "job-titles": "job_titles", departments: "departments" } as const;
export const isListName = (v: string): v is ListName => v in TABLE_OF;

export type EntryValues = { name_ar: string; name_en: string | null; keywords?: string[] };
export type EntryFormState = { fields?: { name_ar?: "required" | "sameName"; name_en?: "required" }; problem?: "failed"; done?: boolean };

const line = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
};

export function readEntry(list: ListName, data: FormData): EntryValues {
  return {
    name_ar: line(data, "name_ar"), name_en: line(data, "name_en") || null,
    ...(list === "topics" && { keywords: line(data, "keywords").split(/[,،]/).map((x) => x.trim()).filter(Boolean) }),
  };
}

/** `others` are the entries already in the list, without the one being edited. */
export function checkEntry(list: ListName, entry: EntryValues, others: ListRow[]): EntryFormState["fields"] {
  if (!entry.name_ar) return { name_ar: "required" };
  if (others.some((x) => fold(x.name_ar) === fold(entry.name_ar))) return { name_ar: "sameName" };
  // Departments always need both names. The other lists show the Arabic name when there is no English.
  if (list === "departments" && !entry.name_en) return { name_en: "required" };
}

/** A short id for a new entry, made from its English name. */
export function newId(entry: EntryValues, taken: string[]): string {
  const base = (entry.name_en ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "item";
  if (base !== "item" && !taken.includes(base)) return base;
  for (let n = 2; ; n++) if (!taken.includes(`${base}-${n}`)) return `${base}-${n}`;
}
