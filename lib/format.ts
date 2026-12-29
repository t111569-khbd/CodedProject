import { byId, type Lists } from "./library.ts";
import type { Doc, DocPart, DocType, Lang } from "./types.ts";
import { docPath } from "./types.ts";

const NAME: Record<Lang, Record<DocType, string>> = {
  ar: { decision: "القرار", law: "القانون", circular: "التعميم" },
  en: { decision: "Decision", law: "Law", circular: "Circular" },
};

/** "Decision No. 412 of 2021" */
export const citation = (doc: Pick<Doc, "type" | "number" | "year">, lang: Lang) =>
  lang === "ar" ? `${NAME.ar[doc.type]} رقم ${doc.number} لسنة ${doc.year}` : `${NAME.en[doc.type]} No. ${doc.number} of ${doc.year}`;

export function formatDate(iso: string, lang: Lang): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn-ca-gregory" : "en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** Text of each paragraph's label: Article 1, Clause 2. */
export const partLabel = (doc: Doc, index: number, lang: Lang) =>
  doc.type === "circular"
    ? lang === "ar" ? `البند ${index + 1}` : `Clause ${index + 1}`
    : lang === "ar" ? `المادة ${index + 1}` : `Article ${index + 1}`;

/** The language a part is really written in, which can differ from the language of the page. */
export const partLang = (doc: Doc, part: DocPart, lang: Lang): Lang => doc.savedLang ?? (doc.noEnglish?.includes(part) ? "ar" : lang);

/** Language and direction for a part that is not in the page's language. */
export function textProps(doc: Doc, part: DocPart, lang: Lang): { lang?: Lang; dir?: "rtl" | "ltr" } {
  const own = partLang(doc, part, lang);
  return own === lang ? {} : { lang: own, dir: own === "ar" ? "rtl" : "ltr" };
}

export const topicName = (doc: Doc, lang: Lang, lists: Lists) => byId(lists.topics, doc.topic)?.[lang] ?? "";
export const jobNames = (doc: Doc, lang: Lang, lists: Lists) => doc.jobs.flatMap((id) => byId(lists.jobs, id)?.[lang] ?? []);

function csvCell(value: string): string {
  // A leading = + - @ would run as a formula in Excel.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(docs: Doc[], lang: Lang, lists: Lists, headings: string[], status: [inForce: string, cancelled: string], origin: string): string {
  const rows = docs.map((d) => [
    NAME[lang][d.type], d.number, d.year, d.reference, d.title[lang], topicName(d, lang, lists),
    jobNames(d, lang, lists).join(" - "), d.date, d.savedLang ? "" : status[d.cancelled ? 1 : 0], d.body[lang].join("\n"), d.memo?.[lang].join("\n") ?? "", origin + docPath(lang, d),
  ]);
  // The first character tells Excel the file is UTF-8, so Arabic shows correctly.
  return "\uFEFF" + [headings, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}
