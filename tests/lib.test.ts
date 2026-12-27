import { test } from "node:test";
import assert from "node:assert/strict";
import { DOCUMENTS } from "../data/documents.ts";
import { JOBS, TOPICS } from "../data/lists.ts";
import { EMPTY_QUERY, markMatches, searchDocs, type Query } from "../lib/search.ts";
import { cleanText, extractFields } from "../lib/extract.ts";
import { readFileSync } from "node:fs";
import { normalise, readNumber, type GrayPage, type Sample, type Shape } from "../lib/digits.ts";
import { fixNumbers, lineText, mergeLine, UNCLEAR, type ScanWord } from "../lib/scan-lines.ts";
import { piecesToText } from "../lib/lines.ts";
import { maskCivilIds } from "../lib/text.ts";
import { rewrite, toPlain } from "../lib/rewrite.ts";
import { toCsv } from "../lib/format.ts";

const find = (q: Partial<Query>) => searchDocs(DOCUMENTS, { ...EMPTY_QUERY, ...q }).map((d) => d.id);

test("data is consistent and holds no civil IDs", () => {
  assert.equal(new Set(DOCUMENTS.map((d) => d.id)).size, DOCUMENTS.length);
  for (const d of DOCUMENTS) {
    assert.equal(d.id, `${d.number}-${d.year}`);
    assert.ok(d.date.startsWith(d.year));
    assert.ok(TOPICS.some((x) => x.id === d.topic));
    for (const j of d.jobs) assert.ok(JOBS.some((x) => x.id === j));
    for (const r of d.related) assert.ok(DOCUMENTS.some((x) => x.id === r), `${d.id} -> ${r}`);
    assert.equal(d.body.ar.length, d.body.en.length);
    assert.equal(!!d.memo, d.type === "law");
    assert.equal(maskCivilIds(JSON.stringify(d)).count, 0);
  }
});

test("one word finds all three types", () => {
  for (const q of ["إجازة", "الاجازات", "leave"]) {
    const types = new Set(searchDocs(DOCUMENTS, { ...EMPTY_QUERY, q }).map((d) => d.type));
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
  const r = extractFields("قرار رقم (٦٣٣) لسنة ٢٠٢٥\nبشأن تنظيم الدورات التدريبية للموظفين\nالمرجع: CS-D/633/25\nالتاريخ: 15/09/2025\nالمادة 1\nوفق القانون رقم 5 لسنة 2001 يعد مسؤول التدريب الخطة. 290000000000");
  assert.deepEqual(
    [r.type, r.number, r.year, r.reference, r.date, r.title, r.topic, r.jobs, r.lang, r.hiddenIds],
    ["decision", "633", "2025", "CS-D/633/25", "2025-09-15", "تنظيم الدورات التدريبية للموظفين", "training", ["training-officer"], "ar", 1],
  );
  assert.ok(!r.body.includes("290000000000"));
});

test("reads a law and splits its memorandum", () => {
  const r = extractFields("Law No. 77 of 2023\nConcerning annual leave\nReference: X/77\nArticle 1\nText.\nExplanatory Memorandum\nWhy.");
  assert.deepEqual([r.type, r.number, r.year, r.title, r.memo, r.lang], ["law", "77", "2023", "annual leave", "Why.", "en"]);
});

test("rephrasing", () => {
  assert.equal(toPlain("لا يجوز الجمع", "ar"), "يُمنع الجمع");
  assert.equal(toPlain("لا يجوز للموظف العمل", "ar"), "لا يحق للموظف العمل");
  assert.equal(toPlain("The employee shall not leave prior to noon.", "en"), "The employee must not leave before noon.");
  assert.match(rewrite(["A. B."], "letter", DOCUMENTS[0], "en"), /Decision No\. 412 of 2021/);
});

test("CSV blocks formulas and escapes quotes", () => {
  const csv = toCsv([{ ...DOCUMENTS[0], reference: '=1+"2"' }], "en", ["h"], "http://x");
  assert.ok(csv.includes(`"'=1+""2"""`));
});

test("repairs common PDF text faults", () => {
  assert.equal(cleanText("قرار رقم )633( لسنة 2025"), "قرار رقم (633) لسنة 2025");
  assert.equal(cleanText("بثلاثين يوما.ً"), "بثلاثين يوماً.");
  assert.equal(cleanText("نص\nً\nيف نص وحىت"), "نص\nفي نص وحتى");
  assert.equal(cleanText("أ\n\nب"), "أ\n\nب");
  assert.equal(extractFields("تعميم رقم 9 لسنة 2024\nصدر في 22 يوليو 2024").date, "2024-07-22");
  assert.equal(extractFields("Circular No. 9 of 2024\nIssued 3 March 2024").date, "2024-03-03");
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
  const r = extractFields("قرار رقم ؟؟؟ لسنة 2024\nبشأن تنظيم التدريب للموظفين\nالمادة 1\nوفق القانون رقم 47 لسنة 1986 يعمل به.");
  assert.deepEqual([r.type, r.number, r.year], ["decision", "", "2024"]);
  assert.equal(extractFields("هران رق لسنة\nبشأن تنظيم التدريب\nالمادة 1\nوفق القانون رقم 47 لسنة 1986").number, "");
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
  const shape = (vector: Float32Array, i: number): Shape => ({ x0: i * 30, x1: i * 30 + 20, y0: 0, y1: 30, area: 200, vector });
  const write = (text: string, font: string) => [...text].map((c, i) => shape(samples.find((s) => s.char === c && s.font === font)!.vector, i));
  for (const font of ["Arial", "Traditional Arabic", "Segoe UI"]) {
    assert.deepEqual(readNumber(write("(٤٧/٢٠٦٣)", font), samples), { text: "(٤٧/٢٠٦٣)", script: "indic", sure: true });
    assert.equal(readNumber(write("2024", font), samples)?.script, "latin");
  }
  assert.equal(readNumber([shape(normalise(new Float32Array(256).fill(1)), 0)], samples)?.sure ?? false, false);
});
