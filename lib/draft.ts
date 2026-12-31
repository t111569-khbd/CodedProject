import type { Extracted } from "./extract.ts";
import { citation } from "./format.ts";
import { maskCivilIds } from "./text.ts";
import type { DocType, Lang } from "./types.ts";

/** What the user can write from a document that was read: another document, a formal letter or a summary. */
export const KINDS = ["document", "letter", "summary"] as const;
export type Kind = (typeof KINDS)[number];

/** The document that was read. It never changes while the new one is written. */
export type Source = {
  type: DocType; number: string; year: string; title: string;
  /** The language the text is written in. The new document uses the same one. */
  lang: Lang;
  body: string[]; memo: string[];
};

export type Draft = {
  id: string; kind: Kind; source: Source;
  type: DocType; number: string; year: string; date: string; topic: string; jobs: string[];
  title: string; body: string;
  updated: number;
};

/** The parts of a draft that a start replaces. */
export type Words = Pick<Draft, "title" | "body">;

const BLANK = "........";
const hide = (text: string) => maskCivilIds(text).text;
export const toParagraphs = (text: string) => text.split(/\n+/).map((p) => p.trim()).filter(Boolean);

/** A line that holds only "Article 3" or "المادة الثالثة". */
const HEADING = /^\(?(?:(?:ال)?(?:مادة|بند)\s+\(?(?:\d+|[ء-ي]+(?:\s+(?:عشرة?|[وء-ي]+ون|[وء-ي]+ين))?)\)?|(?:article|clause)\s+\(?\d+\)?)\s*[:.\-–]?$/i;

/** The source's name, with dots for a number or year that could not be read. */
export const sourceName = (source: Pick<Source, "type" | "number" | "year">, lang: Lang) =>
  citation({ type: source.type, number: source.number || BLANK, year: source.year || BLANK }, lang);

/** The first sentence of each article. Without articles, the first sentence of each paragraph. */
export function keyPoints(paragraphs: string[]): string[] {
  const first = paragraphs.findIndex((p) => HEADING.test(p));
  const points: string[] = [];
  let heading = "";
  for (const paragraph of first === -1 ? paragraphs : paragraphs.slice(first)) {
    if (HEADING.test(paragraph)) {
      heading = paragraph.replace(/\s*[:.\-–]$/, "");
      continue;
    }
    // The other paragraphs of an article only add detail to the first.
    if (first !== -1 && !heading) continue;
    const sentence = paragraph.split(/(?<=[.؟?!])\s+/)[0].replace(/[.:،]$/, "");
    points.push(heading ? `${heading}: ${sentence}` : sentence);
    heading = "";
  }
  return points;
}

/** Lines such as "Decision No. 412 of 2021", "Reference: …" and "Date: …", which belong to the old document only. */
const OLD_DETAIL = /^(?:(?:ال)?(?:قرار|قانون|تعميم)[^\d\n]{0,40}رقم[\s(]*[\d؟]+[^\n]{0,40}|(?:decision|resolution|law|decree|circular)[^\d\n]{0,30}\bno\b[^\n]{0,50}|(?:المرجع|مرجع|التاريخ|تاريخ|reference|ref|date)[^:\n]{0,15}:[^\n]{0,60})$/i;

/** The text without the old number, reference and date at its top, and without a second copy of the title. */
export function withoutOldDetails({ body, title }: Pick<Source, "body" | "title">): string[] {
  const first = body.findIndex((p) => HEADING.test(p));
  const top = first === -1 ? 6 : first;
  return body.filter((p, i) => i >= top || !(OLD_DETAIL.test(p) || p.replace(/^(?:بشأن|في شأن|الموضوع|subject|concerning|regarding)[ :]*/i, "") === title));
}

/** The text a draft begins with. It is made by fixed rules, inside the browser. */
export function startWords(kind: Kind, source: Source): Words {
  if (kind === "document") return { title: source.title, body: withoutOldDetails(source).join("\n\n") };
  const ar = source.lang === "ar";
  const name = sourceName(source, source.lang);
  const points = keyPoints(withoutOldDetails(source)).map((p) => `• ${p}`).join("\n");
  if (kind === "summary") {
    return ar
      ? { title: `ملخص ${name}`, body: `الموضوع: ${source.title}\n\nأهم النقاط:\n${points}` }
      : { title: `Summary of ${name}`, body: `Subject: ${source.title}\n\nMain points:\n${points}` };
  }
  return ar
    ? { title: `بشأن ${name}`, body: `السيد/ ${BLANK} المحترم\n\nتحية طيبة وبعد،\n\nبالإشارة إلى ${name} بشأن «${source.title}»، نود إفادتكم بما يلي:\n\n${points}\n\nللعلم والعمل بما ورد أعلاه.\n\nوتفضلوا بقبول فائق الاحترام` }
    : { title: `Regarding ${name}`, body: `Dear ${BLANK},\n\nWith reference to ${name} on “${source.title}”, please note the following:\n\n${points}\n\nFor your information and action.\n\nKind regards` };
}

/** A new draft from what was read. The number, year and date stay empty, because they belong to the old document. */
export function newDraft(v: Extracted, now: number): Draft {
  const source: Source = {
    type: v.type, number: v.number, year: v.year, title: hide(v.title.trim()), lang: v.lang,
    body: toParagraphs(hide(v.body)), memo: v.type === "law" ? toParagraphs(hide(v.memo)) : [],
  };
  return { id: now.toString(36), kind: "document", source, type: v.type, number: "", year: "", date: "", topic: v.topic, jobs: v.jobs, ...startWords("document", source), updated: now };
}

/** Changes the kind. Words the user has changed are kept. */
export function changeKind(draft: Draft, kind: Kind): Draft {
  const start = startWords(draft.kind, draft.source);
  const untouched = draft.title === start.title && draft.body === start.body;
  return { ...draft, kind, ...(untouched ? startWords(kind, draft.source) : {}) };
}

/** Puts a paragraph after the one that the cursor is in. `at` in the answer is the end of the added text. */
export function addParagraph(text: string, at: number, paragraph: string): { text: string; at: number } {
  const next = text.indexOf("\n", at);
  const end = next === -1 ? text.length : next;
  const before = text.slice(0, end).trimEnd();
  const after = text.slice(end).trimStart();
  const start = before ? `${before}\n\n${paragraph}` : paragraph;
  return { text: after ? `${start}\n\n${after}` : start, at: start.length };
}
