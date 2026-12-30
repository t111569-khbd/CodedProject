import { isGregorian } from "./hijri.ts";
import type { DocRow } from "./library.ts";
import { latinDigits, maskCivilIds } from "./text.ts";
import { TYPES, type DocType } from "./types.ts";

/** Rules for the form that admins use to add and edit documents. */
export type DocValues = Omit<DocRow, "id">;
export type DocField = "type" | "number" | "year" | "issue_date" | "reference" | "title_ar" | "title_en" | "body_ar" | "body_en" | "memo_ar" | "memo_en";
export type DocFieldProblem = "required" | "docNumber" | "docYear" | "date" | "civilId";
export type DocFormState = { fields?: Partial<Record<DocField, DocFieldProblem>>; problem?: "docTaken" | "failed" };

const line = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
};
/** Each line is one paragraph. */
const lines = (data: FormData, key: string) => line(data, key).split(/\n+/).map((x) => x.trim()).filter(Boolean);
const some = <T,>(list: T[]) => (list.length ? list : null);
const all = (data: FormData, key: string) => data.getAll(key).filter((x) => typeof x === "string");

export function readDoc(data: FormData): DocValues {
  const type = line(data, "type") as DocType;
  return {
    type, number: latinDigits(line(data, "number")), year: Number(latinDigits(line(data, "year"))),
    status: line(data, "status") === "cancelled" ? "cancelled" : "in_force",
    issue_date: line(data, "issue_date") || null, reference: line(data, "reference") || null, topic_id: line(data, "topic_id") || null,
    job_ids: all(data, "job_ids"), related_ids: all(data, "related_ids").map(Number).filter(Number.isSafeInteger),
    title_ar: line(data, "title_ar"), title_en: line(data, "title_en") || null,
    body_ar: lines(data, "body_ar"), body_en: some(lines(data, "body_en")),
    // Only laws have an explanatory memorandum.
    memo_ar: type === "law" ? some(lines(data, "memo_ar")) : null, memo_en: type === "law" ? some(lines(data, "memo_en")) : null,
  };
}

/** Returns the fields that need fixing, or nothing when all are fine. */
export function checkDoc(doc: DocValues): DocFormState["fields"] {
  const found: NonNullable<DocFormState["fields"]> = {};
  for (const key of ["reference", "title_ar", "title_en", "body_ar", "body_en", "memo_ar", "memo_en"] as const) {
    if (maskCivilIds([doc[key] ?? ""].flat().join("\n")).count) found[key] = "civilId";
  }
  if (!TYPES.includes(doc.type)) found.type = "required";
  if (!/^[0-9]{1,5}$/.test(doc.number)) found.number = doc.number ? "docNumber" : "required";
  if (!Number.isInteger(doc.year) || doc.year < 1900 || doc.year > 2099) found.year = "docYear";
  if (doc.issue_date && (!isGregorian(doc.issue_date) || Number.isNaN(Date.parse(doc.issue_date)))) found.issue_date = "date";
  if (!doc.title_ar) found.title_ar = "required";
  if (!doc.body_ar.length) found.body_ar = "required";
  // An English memorandum needs the Arabic one, because Arabic is the original.
  if (doc.memo_en && !doc.memo_ar) found.memo_ar = "required";
  return Object.keys(found).length ? found : undefined;
}
