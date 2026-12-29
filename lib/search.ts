import { byId, type Lists } from "./library.ts";
import { isGregorian } from "./hijri.ts";
import type { Doc, DocType, Lang } from "./types.ts";
import { fold, foldWithMap } from "./text.ts";

export const FIELDS = ["all", "number", "year", "reference", "title", "topic", "text", "job"] as const;
export type Field = (typeof FIELDS)[number];

export type Query = {
  q: string;
  field: Field;
  type: DocType | "";
  year: string;
  /** Issue date, as a Gregorian ISO date. */
  date: string;
  topic: string;
  job: string;
};

export const EMPTY_QUERY: Query = { q: "", field: "all", type: "", year: "", date: "", topic: "", job: "" };

// Words people type around a number ("decision no. 412 of 2021") that should not narrow the result.
const FILLER = new Set(["رقم", "لسنه", "سنه", "لعام", "عام", "في", "من", "شان", "بشان", "no", "no.", "of", "the", "for", "number", "year"]);
const TYPE_WORDS: Record<string, DocType> = {
  قرار: "decision", قرارات: "decision", decision: "decision", decisions: "decision",
  قانون: "law", قوانين: "law", law: "law", laws: "law",
  تعميم: "circular", تعاميم: "circular", circular: "circular", circulars: "circular",
};

/** Drop "ال" and the feminine or plural ending, so إجازة also finds الإجازات. */
function stem(w: string): string {
  if (!/^[\u0600-\u06FF]+$/.test(w)) return w;
  const bare = w.length > 4 && w.startsWith("ال") ? w.slice(2) : w;
  if (bare.length > 5 && bare.endsWith("ات")) return bare.slice(0, -2);
  return bare.length > 4 && bare.endsWith("ه") ? bare.slice(0, -1) : bare;
}

const TYPE_BY_STEM = new Map(Object.entries(TYPE_WORDS).map(([w, type]) => [stem(fold(w)), type]));

export function terms(q: string): string[] {
  return fold(q).split(/[\s/\\،,؛;:()"']+/).filter((w) => w && !FILLER.has(w)).map(stem);
}

type Haystack = Record<Exclude<Field, "all">, string>;
/** Prepared text of each document, kept for as long as the same lists are used. */
const caches = new WeakMap<Lists, WeakMap<Doc, Haystack>>();

function haystack(doc: Doc, lists: Lists): Haystack {
  const cache = caches.get(lists) ?? new WeakMap<Doc, Haystack>();
  caches.set(lists, cache);
  const hit = cache.get(doc);
  if (hit) return hit;
  const topic = byId(lists.topics, doc.topic);
  const jobs = doc.jobs.map((id) => byId(lists.jobs, id));
  const both = (p?: { ar: string[]; en: string[] }) => (p ? [...p.ar, ...p.en].join("\n") : "");
  const made: Haystack = {
    number: doc.number,
    year: doc.year,
    reference: fold(doc.reference),
    title: fold(`${doc.title.ar}\n${doc.title.en}`),
    topic: topic ? fold(`${topic.ar}\n${topic.en}`) : "",
    text: fold(`${both(doc.body)}\n${both(doc.memo)}`),
    job: fold(jobs.map((j) => (j ? `${j.ar}\n${j.en}` : "")).join("\n")),
  };
  cache.set(doc, made);
  return made;
}

const WEIGHT: Record<keyof Haystack, number> = {
  number: 100, year: 60, reference: 50, title: 40, topic: 25, job: 25, text: 10,
};

function termScore(doc: Doc, term: string, field: Field, lists: Lists): number {
  const hay = haystack(doc, lists);
  const fields = field === "all" ? (Object.keys(WEIGHT) as (keyof Haystack)[]) : [field];
  let score = 0;
  for (const f of fields) {
    // Numbers and years must match exactly, so "12" does not find 412.
    const matched = f === "number" || f === "year"
      ? hay[f] === term
      : f === "text" && /^\d+$/.test(term)
        ? new RegExp(`(?<!\\d)${term}(?!\\d)`).test(hay[f])
        : hay[f].includes(term);
    if (matched) score += WEIGHT[f];
  }
  if (field === "all" && TYPE_BY_STEM.get(term) === doc.type) score += 5;
  return score;
}

/** Every word must match somewhere. Best matches first, then newest. */
export function searchDocs(docs: Doc[], query: Query, lists: Lists): Doc[] {
  const words = query.field === "reference" ? [fold(query.q).trim()].filter(Boolean) : terms(query.q);
  if (query.q.trim() && !words.length) return [];
  const scored: { doc: Doc; score: number }[] = [];
  for (const doc of docs) {
    if (query.type && doc.type !== query.type) continue;
    if (query.year && doc.year !== query.year) continue;
    if (query.date && doc.date !== query.date) continue;
    if (query.topic && doc.topic !== query.topic) continue;
    if (query.job && !doc.jobs.includes(query.job)) continue;
    let score = 0;
    let ok = true;
    for (const w of words) {
      const s = termScore(doc, w, query.field, lists);
      if (!s) { ok = false; break; }
      score += s;
    }
    if (ok) scored.push({ doc, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || b.doc.year.localeCompare(a.doc.year) || b.doc.date.localeCompare(a.doc.date))
    .map((s) => s.doc);
}

/** Split text into plain and matching parts, for highlighting. */
export function markMatches(text: string, q: string): { text: string; hit: boolean }[] {
  const words = terms(q);
  if (!words.length) return [{ text, hit: false }];
  const { folded, map } = foldWithMap(text);
  const hits = new Uint8Array(text.length);
  for (const w of words) {
    for (let at = folded.indexOf(w); at !== -1; at = folded.indexOf(w, at + w.length)) {
      let end = at + w.length;
      // Mark Arabic words to their end, because the search word was shortened.
      if (/[\u0600-\u06FF]$/.test(w)) while (end < folded.length && /[\u0621-\u064A]/.test(folded[end])) end++;
      hits.fill(1, map[at], map[end - 1] + 1);
    }
  }
  const parts: { text: string; hit: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const hit = hits[i] === 1;
    const last = parts[parts.length - 1];
    if (last && last.hit === hit) last.text += text[i];
    else parts.push({ text: text[i], hit });
  }
  return parts;
}

/** The paragraph that best shows why the document matched. */
export function snippet(doc: Doc, q: string, lang: Lang): string {
  const all = [...doc.body[lang], ...(doc.memo?.[lang] ?? [])];
  const words = terms(q);
  return all.find((p) => words.some((w) => fold(p).includes(w))) ?? all[0] ?? "";
}

export const yearsOf = (docs: Doc[]) => [...new Set(docs.map((d) => d.year).filter(Boolean))].sort().reverse();

export function parseQuery(params: Record<string, string | string[] | undefined>, lists: Lists): Query {
  const get = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : "");
  const field = get("field") as Field;
  const type = get("type") as DocType;
  return {
    q: get("q"),
    field: FIELDS.includes(field) ? field : "all",
    type: ["decision", "law", "circular"].includes(type) ? type : "",
    year: get("year"),
    date: isGregorian(get("date")) ? get("date") : "",
    topic: byId(lists.topics, get("topic")) ? get("topic") : "",
    job: byId(lists.jobs, get("job")) ? get("job") : "",
  };
}

export function toParams(query: Query): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v && !(k === "field" && v === "all")) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}
