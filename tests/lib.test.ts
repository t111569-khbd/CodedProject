import { test } from "node:test";
import assert from "node:assert/strict";
import { DOCUMENTS } from "../data/documents.ts";
import { JOBS, TOPICS } from "../data/lists.ts";
import { toDocs, type DocRow } from "../lib/library.ts";
import { docKey } from "../lib/types.ts";
import { EMPTY_QUERY, markMatches, searchDocs, type Query } from "../lib/search.ts";
import { cleanText, extractFields } from "../lib/extract.ts";
import { readFileSync } from "node:fs";
import { isStop, normalise, readNumber, type GrayPage, type Sample, type Shape } from "../lib/digits.ts";
import { findDoubt, fixNumbers, lineText, mergeLine, UNCLEAR, type ScanWord } from "../lib/scan-lines.ts";
import { formatHijri, toGregorian, toHijri } from "../lib/hijri.ts";
import { removeMarks, shortenJoins } from "../lib/clean-scan.ts";
import { piecesToText } from "../lib/lines.ts";
import { maskCivilIds } from "../lib/text.ts";
import { rewrite, toPlain } from "../lib/rewrite.ts";
import { addParagraph, changeKind, keyPoints, newDraft, sourceName, startWords, withoutOldDetails } from "../lib/draft.ts";
import { MAX_SOURCE, MAX_WISH, readWriteRequest, splitAnswer, toPrompt } from "../lib/draft-request.ts";
import { accountPath, checkValues, cleanPhone, readValues, safeNext } from "../lib/account.ts";
import { checkDoc, readDoc } from "../lib/document-form.ts";
import { checkFile, checkPicture, cleanName, matchesType, MAX_FILE, sizeLabel } from "../lib/files.ts";
import { summarize } from "../lib/dashboard.ts";
import { checkEntry, newId, readEntry } from "../lib/list-form.ts";
import { textProps, toCsv } from "../lib/format.ts";

const LISTS = { jobs: JOBS, topics: TOPICS };
const find = (q: Partial<Query>) => searchDocs(DOCUMENTS, { ...EMPTY_QUERY, ...q }, LISTS).map((d) => d.id);

test("data is consistent and holds no civil IDs", () => {
  assert.equal(new Set(DOCUMENTS.map((d) => d.id)).size, DOCUMENTS.length);
  for (const d of DOCUMENTS) {
    assert.equal(d.id, `${d.number}-${d.year}`);
    assert.ok(d.date.startsWith(d.year));
    assert.ok(TOPICS.some((x) => x.id === d.topic));
    for (const j of d.jobs) assert.ok(JOBS.some((x) => x.id === j));
    for (const r of d.related) assert.ok(DOCUMENTS.some((x) => docKey(x) === r), `${d.id} -> ${r}`);
    assert.equal(d.body.ar.length, d.body.en.length);
    assert.equal(!!d.memo, d.type === "law");
    assert.equal(maskCivilIds(JSON.stringify(d)).count, 0);
  }
});

test("one word finds all three types", () => {
  for (const q of ["إجازة", "الاجازات", "leave"]) {
    const types = new Set(searchDocs(DOCUMENTS, { ...EMPTY_QUERY, q }, LISTS).map((d) => d.type));
    assert.equal(types.size, 3, q);
  }
});

test("number, year and reference searches", () => {
  for (const q of ["412/2021", "قرار رقم 412 لسنة 2021", "القرار رقم ٤١٢ لسنة ٢٠٢١", "Decision No. 412 of 2021"]) {
    assert.equal(find({ q })[0], "412-2021", q);
  }
  assert.deepEqual(find({ q: "412", field: "number" }), ["412-2021"]);
  assert.deepEqual(find({ q: "12", field: "number" }), []);
  assert.deepEqual(find({ q: "2020", field: "year" }), ["118-2020"]);
  assert.deepEqual(find({ q: "cs-c/088/25", field: "reference" }), ["88-2025"]);
  assert.deepEqual(find({ q: "zzzz" }), []);
});

test("job title search and filter", () => {
  assert.ok(find({ q: "محاسب", field: "job" }).includes("52-2023"));
  assert.ok(find({ job: "accountant" }).every((id) => DOCUMENTS.find((d) => d.id === id)!.jobs.includes("accountant")));
});

test("highlight keeps the original letters", () => {
  const parts = markMatches("طلب الإجازة الدورية", "اجازه");
  assert.equal(parts.map((p) => p.text).join(""), "طلب الإجازة الدورية");
  assert.equal(parts.find((p) => p.hit)?.text, "إجازة");
});

test("reads fields from Arabic text", () => {
  const r = extractFields("قرار رقم (٦٣٣) لسنة ٢٠٢٥\nبشأن تنظيم الدورات التدريبية للموظفين\nالمرجع: CS-D/633/25\nالتاريخ: 15/09/2025\nالمادة 1\nوفق القانون رقم 5 لسنة 2001 يعد مسؤول التدريب الخطة. 290000000000", LISTS);
  assert.deepEqual(
    [r.type, r.number, r.year, r.reference, r.date, r.title, r.topic, r.jobs, r.lang, r.hiddenIds],
    ["decision", "633", "2025", "CS-D/633/25", "2025-09-15", "تنظيم الدورات التدريبية للموظفين", "training", ["training-officer"], "ar", 1],
  );
  assert.ok(!r.body.includes("290000000000"));
});

test("reads a law and splits its memorandum", () => {
  const r = extractFields("Law No. 77 of 2023\nConcerning annual leave\nReference: X/77\nArticle 1\nText.\nExplanatory Memorandum\nWhy.", LISTS);
  assert.deepEqual([r.type, r.number, r.year, r.title, r.memo, r.lang], ["law", "77", "2023", "annual leave", "Why.", "en"]);
});

test("rephrasing", () => {
  assert.equal(toPlain("لا يجوز الجمع", "ar"), "يُمنع الجمع");
  assert.equal(toPlain("لا يجوز للموظف العمل", "ar"), "لا يحق للموظف العمل");
  assert.equal(toPlain("The employee shall not leave prior to noon.", "en"), "The employee must not leave before noon.");
  assert.match(rewrite(["A. B."], "letter", DOCUMENTS[0], "en"), /Decision No\. 412 of 2021/);
});

test("CSV blocks formulas and escapes quotes", () => {
  const csv = toCsv([{ ...DOCUMENTS[0], reference: '=1+"2"' }], "en", LISTS, ["h"], ["In force", "Cancelled"], "http://x");
  assert.ok(csv.includes(`"'=1+""2"""`));
});

test("repairs common PDF text faults", () => {
  assert.equal(cleanText("قرار رقم )633( لسنة 2025"), "قرار رقم (633) لسنة 2025");
  assert.equal(cleanText("بثلاثين يوما.ً"), "بثلاثين يوماً.");
  assert.equal(cleanText("نص\nً\nيف نص وحىت"), "نص\nفي نص وحتى");
  assert.equal(cleanText("أ\n\nب"), "أ\n\nب");
  assert.equal(extractFields("تعميم رقم 9 لسنة 2024\nصدر في 22 يوليو 2024", LISTS).date, "2024-07-22");
  assert.equal(extractFields("Circular No. 9 of 2024\nIssued 3 March 2024", LISTS).date, "2024-03-03");
  assert.equal(cleanText("(1) one (2)"), "(1) one (2)");
  const long = "The specialist shall inform each employee of the balance within a period";
  assert.equal(cleanText(`Article 2\n${long}\nof ten days.\nArticle 3`), `Article 2\n${long} of ten days.\nArticle 3`);
});

test("PDF pieces on one line are joined in reading order", () => {
  const piece = (str: string, x: number, width: number, y = 100) => ({ str, x, y, width, height: 12 });
  assert.equal(piecesToText([piece("رقم", 150, 20), piece("2025", 80, 25), piece("قرار", 180, 25), piece("لسنة", 110, 30)]), "قرار رقم لسنة 2025");
  assert.equal(piecesToText([piece("two", 40, 20), piece("one", 10, 20)]), "one two");
});

test("an unclear scanned number is never replaced by a cited one", () => {
  const r = extractFields("قرار رقم ؟؟؟ لسنة 2024\nبشأن تنظيم التدريب للموظفين\nالمادة 1\nوفق القانون رقم 47 لسنة 1986 يعمل به.", LISTS);
  assert.deepEqual([r.type, r.number, r.year], ["decision", "", "2024"]);
  assert.equal(extractFields("هران رق لسنة\nبشأن تنظيم التدريب\nالمادة 1\nوفق القانون رقم 47 لسنة 1986", LISTS).number, "");
});

const word = (text: string, confidence: number, x0: number, x1: number): ScanWord => ({ text, confidence, bbox: { x0, x1, y0: 0, y1: 40 } });
const bbox = { x0: 0, y0: 0, x1: 400, y1: 40 };

test("scan: Arabic words and Latin codes come from the better reading", () => {
  const both = { bbox, words: [word("CS-D/633/25", 90, 0, 200), word("المرجع:", 90, 220, 300), word("logy", 40, 310, 390)] };
  const arabic = { bbox, words: [word("5-0/633/25)", 60, 0, 200), word("المرجع:", 95, 220, 300), word("يوماً", 95, 310, 390)] };
  assert.equal(lineText(mergeLine(both, [arabic])), "يوماً المرجع: CS-D/633/25");
});

test("scan: numbers that cannot be confirmed are marked, not guessed", () => {
  const blank: GrayPage = { width: 400, height: 40, gray: new Uint8Array(16000).fill(255), level: 128 };
  const fixed = fixNumbers([word("لسنة", 95, 200, 300), word("7١7", 90, 100, 180), word("177", 40, 10, 60), word("2025", 95, 310, 390)], bbox, blank, []);
  assert.deepEqual(fixed.map((w) => w.text), ["لسنة", "2025", UNCLEAR, UNCLEAR]);
});

test("scan: digit shapes are recognised, and unlike shapes are refused", () => {
  const stored: [string, string, string][] = JSON.parse(readFileSync("data/digit-samples.json", "utf8"));
  const samples: Sample[] = stored.map(([char, font, s]) => ({ char, font, vector: normalise(Float32Array.from(Buffer.from(s, "base64"))) }));
  const shape = (vector: Float32Array, i: number, tall = 30): Shape => ({ x0: i * 30, x1: i * 30 + 20, y0: 30 - tall, y1: 30, area: 200, vector });
  const write = (text: string, font: string) => [...text].map((c, i) => shape(samples.find((s) => s.char === c && s.font === font)!.vector, i, c === "٠" ? 12 : 30));
  for (const font of ["Arial", "Traditional Arabic", "Segoe UI"]) {
    assert.partialDeepStrictEqual(readNumber(write("(٤٧/٢٠٦٣)", font), samples), { text: "(٤٧/٢٠٦٣)", script: "indic", sure: true });
    assert.equal(readNumber(write("2024", font), samples)?.script, "latin");
  }
  assert.equal(readNumber([shape(normalise(new Float32Array(256).fill(1)), 0)], samples)?.sure ?? false, false);
});

test("search by issue date", () => {
  assert.deepEqual(find({ date: "2025-05-20" }), ["346-2025"]);
  assert.deepEqual(find({ date: "2025-05-21" }), []);
});

test("dates convert both ways, and a day that does not exist is refused", async (context) => {
  const reply = (g: string, day: string, month: number, year: string) => ({ gregorian: { date: g }, hijri: { day, year, month: { number: month } } });
  context.mock.method(globalThis, "fetch", async (url: string) => {
    const path = new URL(url).pathname;
    const data = path.includes("hToG/18-07-1448") ? reply("27-12-2026", "18", 7, "1448")
      : path.includes("timingsByCity/27-12-2026") ? { date: reply("27-12-2026", "18", 7, "1448") }
        : path.includes("hToG/30-01-1448") ? reply("15-07-2026", "30", 1, "1448")
          : path.includes("timingsByCity/15-07-2026") ? { date: reply("15-07-2026", "01", 2, "1448") } : null;
    return new Response(JSON.stringify({ data }), { status: data ? 200 : 500 });
  });
  const hijri = { day: "18", month: "7", year: "1448" };
  assert.deepEqual(await toHijri("2026-12-27"), hijri);
  assert.equal(await toGregorian(hijri), "2026-12-27");
  assert.equal(await toGregorian({ day: "30", month: "1", year: "1448" }), null);
  await assert.rejects(toHijri("2020-01-01"));
  assert.equal(formatHijri(hijri, "ar"), "18 رجب 1448 هـ");
});

/** A small page drawn with characters: # is ink. */
const drawn = (rows: string[][]): GrayPage => ({
  width: rows[0].length, height: rows.length, level: 128, gray: Uint8Array.from(rows.flat(), (c) => (c === "#" ? 0 : 255)),
});

test("scan: ruled lines and specks are erased, letters stay", () => {
  const rows = Array.from({ length: 60 }, () => " ".repeat(80).split(""));
  for (let x = 5; x < 75; x++) rows[3][x] = "#";
  rows[20][10] = "#";
  for (let y = 30; y < 45; y++) for (let x = 30; x < 36; x++) rows[y][x] = "#";
  assert.equal(removeMarks(drawn(rows)).gray.filter((g) => g === 0).length, 15 * 6);
});

test("scan: long joins between letters are shortened, and places lead back to the original", () => {
  const rows = Array.from({ length: 40 }, () => " ".repeat(120).split(""));
  const letter = (x0: number) => { for (let y = 5; y < 35; y++) for (let x = x0; x < x0 + 6; x++) rows[y][x] = "#"; };
  letter(100);
  letter(20);
  for (let x = 26; x < 100; x++) rows[32][x] = "#";
  const { page, restore } = shortenJoins(drawn(rows), [{ x0: 20, y0: 5, x1: 105, y1: 34 }]);
  const columns = [...Array(120).keys()].filter((x) => page.gray[10 * 120 + x] === 0);
  assert.equal(columns.length, 12);
  const box = { x0: columns[0], x1: columns[5], y0: 5, y1: 34 };
  assert.ok(box.x0 > 80);
  const [line] = restore([{ bbox: box, words: [{ text: "ا", confidence: 90, bbox: box }] }]);
  assert.deepEqual([line.words[0].bbox.x0, line.words[0].bbox.x1], [20, 25]);
});

test("scan: a full stop after a number is not a zero", () => {
  const shape = (x0: number, y0: number, y1: number): Shape => ({ x0, x1: x0 + 8, y0, y1, area: 50, vector: new Float32Array(256) });
  const number = [shape(20, 10, 31), shape(40, 18, 26), shape(60, 5, 43)];
  assert.equal(isStop(shape(5, 27, 32), number), true);
  assert.equal(isStop(shape(5, 18, 26), number), false);
});

test("scan: a doubtful word is found in the tidied text", () => {
  const text = "تعميم رقم (؟؟؟) لسنة 2016\n1) الموعد ؟؟؟";
  const doubt = { text: "؟؟؟", line: "١( الموعد: ؟؟؟", bbox };
  assert.deepEqual(findDoubt(text, doubt), [text.lastIndexOf("؟؟؟"), text.length]);
  assert.equal(findDoubt("نص آخر", doubt), null);
});

test("lists, headings on two lines and deadlines", () => {
  assert.equal(cleanText("1) محرر\n2) مترجم (أول)"), "1) محرر\n2) مترجم (أول)");
  const r = extractFields("تعميم رقم 48 لسنة 2016\nبشأن\nالإعلان عن دورات تدريبية\n1) آخر موعد للتقديم: 2016/07/19", LISTS);
  assert.deepEqual([r.title, r.date, r.year], ["الإعلان عن دورات تدريبية", "", "2016"]);
});

test("database rows become documents, and missing English falls back to Arabic", () => {
  const row: DocRow = {
    id: 1, type: "law", number: "7", year: 2020, status: "cancelled", issue_date: null, reference: null, topic_id: null,
    job_ids: null, related_ids: [2, 99], title_ar: "قانون", title_en: "Law", body_ar: ["نص"], body_en: null, memo_ar: ["مذكرة"], memo_en: null,
  };
  // The same number and year, but another type.
  const [law, decision] = toDocs([row, { ...row, id: 2, type: "decision", status: "in_force", related_ids: [1], body_en: ["Text"], memo_ar: null }]);
  assert.deepEqual([law.related, decision.related], [["decision/7-2020"], ["law/7-2020"]]);
  assert.deepEqual([law.cancelled, decision.cancelled, law.year, law.date, law.topic, law.jobs], [true, false, "2020", "", "", []]);
  assert.deepEqual([law.body.en, law.memo?.en, law.noEnglish], [["نص"], ["مذكرة"], ["body", "memo"]]);
  assert.deepEqual([decision.body.en, decision.memo, decision.noEnglish], [["Text"], undefined, undefined]);
  assert.deepEqual([textProps(law, "body", "en"), textProps(law, "title", "en"), textProps(law, "body", "ar")], [{ lang: "ar", dir: "rtl" }, {}, {}]);
});

test("account forms accept good values and name the bad fields", () => {
  const data = new FormData();
  for (const [k, v] of Object.entries({ name: "  Sample   Person ", email: " Sample@Example.com ", password: "12345678", department: "finance", phone: "+965 ٥٠٠٠ ٠٠١٢" })) data.set(k, v);
  const values = readValues(data);
  assert.deepEqual(values, { name: "Sample Person", email: "sample@example.com", password: "12345678", department: "finance", phone: "50000012" });
  assert.equal(checkValues(values, ["name", "email", "password", "department", "phone"]), undefined);
  assert.deepEqual(checkValues({ name: "x", email: "a@b", password: "123", department: "", phone: "500" }, ["name", "email", "password", "department", "phone"]),
    { name: "name", email: "email", password: "password", department: "required", phone: "phone" });
  assert.equal(cleanPhone("96512345"), "96512345");
});

test("after signing in, only pages of this site open", () => {
  assert.equal(safeNext("/ar/search?q=1", "en"), "/en/search?q=1");
  assert.equal(safeNext("/en", "ar"), "/ar");
  for (const bad of ["https://example.com", "//example.com", "/arx", "/ar\\x", "/en/signin?next=/en", undefined, ["/en/jobs"]]) assert.equal(safeNext(bad, "en"), "/en");
  assert.equal(accountPath("signin", "en", "/en/jobs"), "/en/signin?next=%2Fen%2Fjobs");
  assert.equal(accountPath("signup", "ar"), "/ar/signup");
});

test("the document form reads lines as paragraphs and names the bad fields", () => {
  const data = new FormData();
  for (const [k, v] of Object.entries({ type: "decision", number: "٤١٢", year: "2021", title_ar: " عنوان ", body_ar: "أول\n\n ثان ", memo_ar: "مذكرة", issue_date: "2021-02-03" })) data.set(k, v);
  data.append("related_ids", "3"); data.append("related_ids", "x");
  const doc = readDoc(data);
  assert.equal(checkDoc(doc), undefined);
  assert.deepEqual([doc.number, doc.year, doc.body_ar, doc.body_en, doc.memo_ar, doc.related_ids, doc.status], ["412", 2021, ["أول", "ثان"], null, null, [3], "in_force"]);
  assert.deepEqual(checkDoc({ ...doc, type: "x" as "law", number: "", year: NaN, issue_date: "2021-13-40", title_ar: "", body_ar: [], body_en: ["ID 000000000000"] }),
    { body_en: "civilId", type: "required", number: "required", year: "docYear", issue_date: "date", title_ar: "required", body_ar: "required" });
});

test("list entries need a new name and get a free id", () => {
  const data = new FormData();
  for (const [k, v] of Object.entries({ name_ar: " الأجازات  ", name_en: "Leave & Holidays", keywords: "إجازة، عطلة , " })) data.set(k, v);
  const entry = readEntry("topics", data);
  assert.deepEqual(entry, { name_ar: "الأجازات", name_en: "Leave & Holidays", keywords: ["إجازة", "عطلة"] });
  assert.equal(checkEntry("topics", entry, []), undefined);
  assert.deepEqual(checkEntry("topics", entry, [{ id: "x", name_ar: "الاجازات", name_en: null }]), { name_ar: "sameName" });
  assert.deepEqual(checkEntry("departments", { name_ar: "أ", name_en: null }, []), { name_en: "required" });
  assert.equal(checkEntry("job-titles", { name_ar: "أ", name_en: null }, []), undefined);
  assert.equal(newId(entry, []), "leave-holidays");
  assert.equal(newId(entry, ["leave-holidays"]), "leave-holidays-2");
  assert.equal(newId({ name_ar: "أ", name_en: null }, []), "item-2");
});

test("files are checked by type, size and content", () => {
  const bytes = (...x: number[]) => new Uint8Array(x);
  assert.equal(checkFile({ name: "تقرير.PDF", size: 10 }), undefined);
  assert.equal(checkFile({ name: "page.html", size: 10 }), "type");
  assert.equal(checkFile({ name: "x.constructor", size: 10 }), "type");
  assert.equal(checkFile({ name: "none", size: 10 }), "type");
  assert.equal(checkFile({ name: "a.txt", size: 0 }), "empty");
  assert.equal(checkFile({ name: "a.png", size: MAX_FILE }), undefined);
  assert.equal(checkFile({ name: "a.png", size: MAX_FILE + 1 }), "tooBig");
  assert.equal(matchesType("a.pdf", bytes(0x25, 0x50, 0x44, 0x46, 0x2d)), true);
  assert.equal(matchesType("a.pdf", bytes(0x4d, 0x5a, 0, 0)), false);
  assert.equal(matchesType("a.csv", bytes(97, 44, 98)), true);
  assert.equal(matchesType("a.txt", bytes(97, 0, 98)), false);
  assert.equal(cleanName(" a/b\u202Efdp.pdf "), "a-bfdp.pdf");
  assert.equal(cleanName(`${"x".repeat(300)}.docx`).length, 200);
  assert.ok(cleanName(`${"x".repeat(300)}.docx`).endsWith(".docx"));
  assert.equal(checkPicture({ name: "a.pdf", size: 10 }), "type");
  assert.equal(checkPicture({ name: "a.JPG", size: 10 }), undefined);
  assert.equal(sizeLabel(1536, "en"), "1.5 KB");
  assert.equal(sizeLabel(MAX_FILE, "ar"), "10 ميغابايت");
});

test("the dashboard counts documents, users and what is missing", () => {
  const row = (id: number, x: Partial<DocRow>): DocRow => ({
    id, type: "decision", number: String(id), year: 2024, status: "in_force", issue_date: null, reference: null, topic_id: "leave", job_ids: ["accountant"], related_ids: null,
    title_ar: "أ", title_en: "A", body_ar: ["أ"], body_en: ["A"], memo_ar: null, memo_en: null, ...x,
  });
  const department = { id: "finance", ar: "أ", en: "A" };
  const found = summarize({
    rows: [row(1, {}), row(2, { type: "law", year: 2021, memo_ar: ["أ"] }), row(3, { topic_id: null, job_ids: null }), row(4, { status: "cancelled", topic_id: "pay", title_en: null })],
    lists: LISTS, departments: [department], withFiles: [1, 1, 3],
    users: [{ status: "active", department }, { status: "frozen", department }],
  });
  assert.deepEqual([found.inForce, found.cancelled, found.frozen, found.suspended], [3, 1, 1, 0]);
  assert.deepEqual(found.types, [{ id: "decision", count: 3 }, { id: "law", count: 1 }, { id: "circular", count: 0 }]);
  assert.deepEqual(found.years.map((x) => [x.id, x.count]), [["2021", 1], ["2022", 0], ["2023", 0], ["2024", 3]]);
  assert.deepEqual(found.topics, [{ id: "leave", count: 2 }, { id: "pay", count: 1 }]);
  assert.deepEqual(found.jobs, [{ id: "accountant", count: 3 }]);
  assert.deepEqual(found.departments, [{ id: "finance", count: 2 }]);
  assert.deepEqual(found.needs, [{ need: "noEnglish", ids: [2] }, { need: "noTopic", ids: [3] }, { need: "noFile", ids: [2] }]);
  assert.deepEqual(summarize({ rows: [], lists: LISTS, departments: [], withFiles: [], users: [] }).years, []);
});

const SOURCE = (lang: "ar" | "en") => {
  const doc = DOCUMENTS[0];
  const label = lang === "ar" ? "المادة" : "Article";
  return newDraft({
    type: "decision", number: "412", year: "2021", date: "2021-03-01", reference: "", title: doc.title[lang], topic: "", jobs: [], lang, memo: "", hiddenIds: 0,
    body: [lang === "ar" ? "بعد الاطلاع على القانون" : "Having seen the law", ...doc.body[lang].flatMap((p, i) => [`${label} ${i + 1}`, p]), "000000000000"].join("\n"),
  }, 1_700_000_000_000);
};

test("a new draft starts from the document without its number or any civil ID", () => {
  for (const lang of ["ar", "en"] as const) {
    const draft = SOURCE(lang);
    assert.deepEqual([draft.number, draft.year, draft.date], ["", "", ""]);
    assert.equal(maskCivilIds(JSON.stringify(draft)).count, 0);
    const letter = changeKind(draft, "letter");
    assert.ok(letter.body.includes("412") && letter.body.includes("2021") && letter.body.includes("•"));
    // Words the user changed stay when the kind changes.
    assert.equal(changeKind({ ...letter, body: "x" }, "summary").body, "x");
    assert.equal(changeKind(letter, "document").body, draft.body);
    const points = startWords("summary", draft.source).body;
    assert.ok(points.includes(lang === "ar" ? "• المادة 1: " : "• Article 1: "));
    assert.ok(!points.includes(draft.source.body[0]), "the opening lines are not a main point");
  }
  assert.deepEqual(keyPoints(["المادة الأولى", "نص أول. تفصيل.", "فقرة ثانية.", "مادة (2)", "نص ثانٍ."]), ["المادة الأولى: نص أول", "مادة (2): نص ثانٍ"]);
  const old = ["قرار رقم (633) لسنة 2025", "بشأن تنظيم الدورات", "المرجع: CS-D/633/25", "التاريخ: 15/09/2025", "بعد الاطلاع على القانون رقم 15 لسنة 1979 وتعديلاته،", "المادة 1", "قرار رقم 3 لسنة 2020"];
  assert.deepEqual(withoutOldDetails({ body: old, title: "تنظيم الدورات" }), old.slice(4));
  assert.deepEqual(withoutOldDetails({ body: ["Decision No. (633) of 2025", "Concerning training", "Date: 15/09/2025", "Article 1", "x"], title: "training" }), ["Article 1", "x"]);
  assert.deepEqual(keyPoints(["One. Two.", "Three."]), ["One", "Three"]);
  assert.ok(sourceName({ type: "law", number: "", year: "" }, "ar").includes("...."));
});

test("a paragraph is added after the one with the cursor", () => {
  assert.deepEqual(addParagraph("", 0, "new"), { text: "new", at: 3 });
  assert.deepEqual(addParagraph("one\n\ntwo", 1, "new"), { text: "one\n\nnew\n\ntwo", at: 8 });
  assert.deepEqual(addParagraph("one\n\ntwo", 8, "new"), { text: "one\n\ntwo\n\nnew", at: 13 });
});

test("a request to Claude is checked and holds no civil ID", () => {
  const { source } = SOURCE("ar");
  const good = { kind: "letter", type: "decision", wish: "خطاب للموظف 000000000000", source };
  const read = readWriteRequest(good);
  assert.ok(read && read !== "tooLong");
  assert.equal(maskCivilIds(toPrompt(read)).count, 0);
  assert.ok(toPrompt(read).includes("in Arabic"));
  for (const bad of [null, "x", {}, { ...good, kind: "x" }, { ...good, wish: " " }, { ...good, source: { ...source, body: "x" } }, { ...good, source: { ...source, lang: "fr" } }]) {
    assert.equal(readWriteRequest(bad), null);
  }
  assert.equal(readWriteRequest({ ...good, wish: "x".repeat(MAX_WISH + 1) }), "tooLong");
  assert.equal(readWriteRequest({ ...good, source: { ...source, body: ["x".repeat(MAX_SOURCE + 1)] } }), "tooLong");
  assert.deepEqual(splitAnswer("\nTitle\n\nOne\n\nTwo"), { title: "Title", body: "One\n\nTwo" });
  assert.deepEqual(splitAnswer(""), { title: "", body: "" });
});
