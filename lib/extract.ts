import type { Lists } from "./library.ts";
import type { DocType, Lang } from "./types.ts";
import { fold, latinDigits, maskCivilIds } from "./text.ts";

export type Extracted = {
  type: DocType;
  number: string;
  year: string;
  date: string;
  reference: string;
  title: string;
  topic: string;
  jobs: string[];
  lang: Lang;
  body: string;
  memo: string;
  hiddenIds: number;
};

const TYPE_PATTERNS: [DocType, RegExp][] = [
  ["decision", /قرار|\b(?:decision|resolution)\b/i],
  ["law", /قانون|\b(?:law|decree)\b/i],
  ["circular", /تعميم|\bcircular\b/i],
];

const MEMO_HEADING = /^[^\S\n]*(?:ال)?مذكرة[^\S\n]+(?:ال)?(?:تفسيرية|إيضاحية|ايضاحية)[^\n]*$|^[^\S\n]*explanatory (?:memorandum|note)[^\n]*$/im;

/** A list item such as 1) or أ) */
const LIST_MARK = /^(?:\d{1,3}|[\u0621-\u064A])\)[^()]*(?:\([^()]*\)[^()]*)*$/;

/** PDFs often store brackets in Arabic lines the wrong way round: )633( */
const fixBrackets = (line: string) =>
  /^[^()]*\)/.test(line) && !LIST_MARK.test(line) && /[\u0600-\u06FF]/.test(line) ? line.replace(/[()]/g, (c) => (c === "(" ? ")" : "(")) : line;

/** Join a sentence that was wrapped onto the next line of the page. */
function joinWrapped(text: string): string {
  const lines = text.split("\n");
  const longest = Math.max(...lines.map((l) => l.length));
  let out = lines[0];
  for (let i = 1; i < lines.length; i++) {
    const before = lines[i - 1];
    const wrapped = before.length > 40 && before.length > longest * 0.7 && lines[i] && !/[.:؛!?؟]$/.test(before) && !LIST_MARK.test(lines[i]);
    out += (wrapped ? " " : "\n") + lines[i];
  }
  return out;
}

export function cleanText(raw: string): string {
  // NFKC turns the joined letter shapes stored in many Arabic PDFs back into normal letters.
  const text = latinDigits(raw.normalize("NFKC"))
    .replace(/[\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    // Joined letters that some fonts store in swapped order. Only words with one possible reading.
    .replace(/(?<![\u0600-\u06FF])(و?)يف(?![\u0600-\u06FF])/g, "$1في")
    .replace(/(?<![\u0600-\u06FF])(و?)حىت(?![\u0600-\u06FF])/g, "$1حتى")
    .replace(/تفسريية/g, "تفسيرية")
    // Vowel marks left alone on their own line.
    .replace(/^[\s\u064B-\u0652]+$\n?/gm, (m) => (/[\u064B-\u0652]/.test(m) ? "" : m))
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/([.,،؛:])([\u064B-\u0652])/g, "$2$1")
    .trim();
  return joinWrapped(text.split("\n").map(fixBrackets).join("\n"));
}

/** Compare job titles without "ال" and the letters joined before it. */
const loose = (s: string) => fold(s).replace(/(^|[^\u0621-\u064A])(?:[وفبك]?ال|و?لل)(?=[\u0621-\u064A]{3})/g, "$1");

function isoDate(y: string, m: string, d: string): string {
  const iso = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  const parsed = new Date(`${iso}T00:00:00Z`);
  return !isNaN(parsed.getTime()) && parsed.toISOString().startsWith(iso) ? iso : "";
}

const MONTHS = [
  ["يناير", "january"], ["فبراير", "february"], ["مارس", "march"], ["أبريل", "ابريل", "إبريل", "april"], ["مايو", "may"], ["يونيو", "june"],
  ["يوليو", "july"], ["أغسطس", "اغسطس", "august"], ["سبتمبر", "september"], ["أكتوبر", "اكتوبر", "october"], ["نوفمبر", "november"], ["ديسمبر", "december"],
];

/** Lines that speak of another date than the issue date. */
const OTHER_DATE = /موعد|يبدأ|تبدأ|ينتهي|تنتهي|اعتبارا|\b(?:deadline|starts?|begins?|ends?|closes?|opens?|no later than)\b/i;

function findDate(text: string): string {
  const ymd = text.match(/(?<!\d)((?:19|20)\d{2})[-/.](\d{1,2})[-/.](\d{1,2})(?!\d)/);
  if (ymd) return isoDate(ymd[1], ymd[2], ymd[3]);
  const dmy = text.match(/(?<!\d)(\d{1,2})[-/.](\d{1,2})[-/.]((?:19|20)\d{2})(?!\d)/);
  if (dmy) return isoDate(dmy[3], dmy[2], dmy[1]);
  const named = text.match(new RegExp(`(?<!\\d)(\\d{1,2}) (${MONTHS.flat().join("|")}),? ((?:19|20)\\d{2})(?!\\d)`, "i"));
  return named ? isoDate(named[3], String(MONTHS.findIndex((m) => m.includes(named[2].toLowerCase())) + 1), named[1]) : "";
}

export function extractFields(raw: string, lists: Lists): Extracted {
  const { text, count } = maskCivilIds(cleanText(raw));
  // Only the heading names this document. The articles below it often cite other laws and dates.
  const firstPart = text.search(/^(?:(?:ال)?(?:مادة|بند)|article|clause)(?![\u0621-\u064Aa-z])/im);
  const head = text.slice(0, firstPart > 20 ? Math.min(firstPart, 900) : 900);
  const lang: Lang = (text.match(/[\u0600-\u06FF]/g)?.length ?? 0) >= (text.match(/[a-z]/gi)?.length ?? 0) ? "ar" : "en";

  let type: DocType = "decision";
  let first = Infinity;
  for (const [t, re] of TYPE_PATTERNS) {
    const at = head.search(re);
    if (at !== -1 && at < first) { first = at; type = t; }
  }

  const G = "[\\s()\\[\\]:.]*";
  const numbered = head.match(new RegExp(`(?:رقم|\\bno\\b|\\bnumber\\b)${G}(\\d{1,5})${G}(?:/|لسنة|لعام|سنة|عام|\\bof\\b|\\bfor\\b)${G}((?:19|20)\\d{2})`, "i"))
    ?? head.match(/(?<![\d/])(\d{1,5}) ?\/ ?((?:19|20)\d{2})(?![\d/])/);
  // A deadline or a start day is not the issue date.
  const issued = (part: string) => findDate(part.split("\n").filter((l) => !OTHER_DATE.test(l)).join("\n"));
  const date = issued(head) || issued(text.slice(-300));
  // A scanned number that could not be read is left empty, never replaced by the next number in the text.
  const unclear = head.search(/رقم[\s(]*؟؟؟/);
  const usable = unclear === -1 || (numbered?.index ?? Infinity) < unclear;
  const number = !usable ? "" : numbered?.[1] ?? head.match(new RegExp(`(?:رقم|\\bno\\b|\\bnumber\\b)${G}(\\d{1,5})(?!\\d)`, "i"))?.[1] ?? "";
  const year = (usable && numbered?.[2]) || (date.slice(0, 4) || (head.match(/(?<!\d)(?:19|20)\d{2}(?!\d)/)?.[0] ?? ""));

  const reference = head.match(/(?:المرجع|مرجع|\bref(?:erence)?\b)(?: ?رقم| ?no)?[ .]*[::] *([^\n]{2,40})/i)?.[1].replace(/؟؟؟/g, "").trim() ?? "";
  const title = head.match(/(?:بشأن|في شأن|الموضوع|\bsubject\b|\bconcerning\b|\bregarding\b)[ :]*\n*([^\n]{4,200})/i)?.[1].trim()
    ?? head.split("\n").find((l) => l.length > 12 && !/\d/.test(l))?.trim() ?? "";

  const folded = fold(text);
  const looseText = loose(text);
  const jobs = lists.jobs.filter((j) => looseText.includes(loose(j.ar)) || folded.includes(fold(j.en))).map((j) => j.id);
  const foldedTitle = fold(title);
  let topic = "";
  let best = 0;
  for (const t of lists.topics) {
    let score = 0;
    for (const k of t.keywords.map(fold)) {
      score += folded.split(k).length - 1 + (foldedTitle.includes(k) ? 5 : 0);
    }
    if (score > best) { best = score; topic = t.id; }
  }

  const memoAt = type === "law" ? text.match(MEMO_HEADING) : null;
  const body = memoAt ? text.slice(0, memoAt.index).trim() : text;
  const memo = memoAt ? text.slice(memoAt.index! + memoAt[0].length).trim() : "";

  return { type, number, year, date, reference, title, topic, jobs, lang, body, memo, hiddenIds: count };
}
