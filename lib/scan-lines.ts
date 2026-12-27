import { cropInk, findShapes, isClearDigit, readNumber, type GrayPage, type Sample, type Shape } from "./digits.ts";
import { piecesToText } from "./lines.ts";

export type Box = { x0: number; y0: number; x1: number; y1: number };
export type ScanWord = { text: string; confidence: number; bbox: Box };
export type ScanLine = { bbox: Box; words: ScanWord[] };

/** Written in place of a number that could not be read with certainty. */
export const UNCLEAR = "؟؟؟";

const ARABIC_LETTER = /[\u0621-\u064A]/;
const CODE = /[A-Z]{2,}[\d-]*[-/][A-Z\d]/;
const HAS_DIGIT = /[\d٠-٩]/;
const TWO_LETTERS = /[\u0621-\u064A]{2}/;
const onlyDigits = (s: string) => s.replace(/\D/g, "");
const bare = (s: string) => s.replace(/[\u200B-\u200F\u202A-\u202E]/g, "");
export const mostlyArabic = (s: string) => (s.match(/[\u0621-\u064A]/g)?.length ?? 0) > (s.match(/[a-z]/gi)?.length ?? 0);

const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));

/** Keep English words and reference codes that the two-language reading was sure about. */
const isLatin = (w: ScanWord) => {
  const text = bare(w.text);
  return CODE.test(text) || (w.confidence >= 85 && /^[A-Za-z][A-Za-z.,-]{2,}$/.test(text));
};

/**
 * The Arabic reading is better on Arabic words. The two-language reading is better on Latin ones.
 * Take Arabic words from the first and Latin words from the second.
 */
export function mergeLine(both: ScanLine, arabicLines: ScanLine[]): ScanWord[] {
  if (!both.words.some((w) => ARABIC_LETTER.test(w.text))) return both.words;
  const height = both.bbox.y1 - both.bbox.y0;
  const same = arabicLines.filter((l) => overlap(l.bbox.y0, l.bbox.y1, both.bbox.y0, both.bbox.y1) > height * 0.5
    && overlap(l.bbox.x0, l.bbox.x1, both.bbox.x0, both.bbox.x1) > 0);
  if (same.length !== 1) return both.words;
  const latin = both.words.filter(isLatin);
  const covered = (w: ScanWord) => latin.some((l) => overlap(w.bbox.x0, w.bbox.x1, l.bbox.x0, l.bbox.x1) > (w.bbox.x1 - w.bbox.x0) * 0.5);
  return [...same[0].words.filter((w) => !covered(w)), ...latin];
}

/** Could this word be a number the model misread? Clear Arabic and Latin words are left alone. */
const maybeNumber = (w: ScanWord) => {
  const text = bare(w.text);
  if (isLatin(w)) return false;
  return HAS_DIGIT.test(text) || w.confidence < 60 || !TWO_LETTERS.test(text);
};

function shapesIn(page: GrayPage, box: Box, level?: number): Shape[] {
  const x0 = Math.max(0, box.x0 - 3), y0 = Math.max(0, box.y0 - 3);
  const found = findShapes(cropInk(page, x0, y0, Math.min(page.width, box.x1 + 3), Math.min(page.height, box.y1 + 3), level));
  return found.map((s) => ({ ...s, x0: s.x0 + x0, x1: s.x1 + x0, y0: s.y0 + y0, y1: s.y1 + y0 }));
}

const middle = (b: { x0: number; x1: number }) => (b.x0 + b.x1) / 2;
const within = (s: Shape, w: ScanWord) => middle(s) >= w.bbox.x0 - 2 && middle(s) <= w.bbox.x1 + 2;
const heightOf = (shapes: Shape[]) => Math.max(...shapes.map((s) => s.y1 - s.y0 + 1));

/** In a blurred scan a digit can touch a bracket or slash. Counting only darker ink pulls them apart. */
function separate(shape: Shape, page: GrayPage, samples: Sample[]): Shape[] {
  for (const share of [0.85, 0.7, 0.55]) {
    const parts = shapesIn(page, shape, page.level * share).filter((s) => s.area > shape.area * 0.04);
    if (parts.length > 1 && parts.length < 5 && parts.every((p) => isClearDigit(p, samples))) return parts;
  }
  return [shape];
}

/**
 * Re-read Arabic-Indic numbers from the picture itself.
 * The model's word boxes often cut a number short, so numbers are rebuilt from neighbouring clear digit shapes.
 */
export function fixNumbers(words: ScanWord[], line: Box, page: GrayPage, samples: Sample[]): ScanWord[] {
  const doubtful = words.filter(maybeNumber);
  if (!doubtful.length) return words;
  const clear = words.filter((w) => !maybeNumber(w));
  const tall = line.y1 - line.y0;

  const ink = shapesIn(page, line)
    .filter((s) => s.area > tall * tall * 0.002 && !clear.some((w) => within(s, w)))
    .flatMap((s) => (isClearDigit(s, samples) ? [{ s, digit: true }] : separate(s, page, samples).map((part, _, all) => ({ s: part, digit: all.length > 1 }))))
    .sort((p, q) => p.s.x0 - q.s.x0);

  const runs: Shape[][] = [];
  let previous: Shape | undefined;
  for (const { s, digit } of ink) {
    if (digit) {
      const run = runs.at(-1);
      const barrier = previous && clear.some((w) => middle(w.bbox) > previous!.x1 && middle(w.bbox) < s.x0);
      if (run && previous && !barrier && s.x0 - previous.x1 < heightOf([...run, s])) run.push(s);
      else runs.push([s]);
    }
    previous = digit ? s : undefined;
  }

  // Ordinary 0-9 numbers: keep them when the shapes agree, or when the model is confident and nothing speaks against it.
  const isLatinNumber = (w: ScanWord) => {
    const text = bare(w.text);
    if (!/\d/.test(text) || /[٠-٩]/.test(text)) return false;
    // Thin strokes can break in a scan. Counting lighter ink joins them again.
    const agrees = [1.15, 1.3].some((share) => {
      const joined = shapesIn(page, w.bbox, Math.min(235, page.level * share)).filter((s) => s.area > tall * tall * 0.002);
      const read = joined.length ? readNumber(joined, samples) : null;
      return read?.script === "latin" && onlyDigits(read.text) === onlyDigits(text);
    });
    if (agrees) return true;
    const own = ink.filter(({ s }) => within(s, w)).map(({ s }) => s);
    const found = own.length ? readNumber(own, samples) : null;
    // More pieces of ink than characters: a sign such as % was read as digits.
    if (own.length > text.length) return false;
    if (found?.script === "latin") return w.confidence >= 80 || onlyDigits(found.text) === onlyDigits(text);
    return !found && w.confidence >= 85 && !own.some((s) => isClearDigit(s, samples, "٢٣٤٦٧٨"));
  };
  const ordinary = doubtful.filter(isLatinNumber);
  const pending = doubtful.filter((w) => !ordinary.includes(w));

  const out = [...clear, ...ordinary];
  const replaced = new Set<ScanWord>();
  for (const run of runs) {
    const bbox = { x0: run[0].x0, x1: Math.max(...run.map((s) => s.x1)), y0: Math.min(...run.map((s) => s.y0)), y1: Math.max(...run.map((s) => s.y1)) };
    if (ordinary.some((w) => run.some((s) => within(s, w)))) continue;
    const under = pending.filter((w) => run.some((s) => within(s, w)));
    if (!under.length || under.some((w) => replaced.has(w))) continue;
    const found = readNumber(run, samples);
    const hadDigits = under.some((w) => HAS_DIGIT.test(bare(w.text)));
    // Brackets alone are not a number. Letters are only replaced when the digits are certain.
    if (!found || found.script === "latin" || (!hadDigits && !(found.sure && under.every((w) => !TWO_LETTERS.test(w.text))))) continue;
    // Other ink under the same words, or loose beside them, means that part of the number could not be read.
    const height = heightOf(run);
    const missing = ink.some(({ s }) => {
      if (run.includes(s) || s.y1 - s.y0 < height * 0.1) return false;
      const fullStop = s.x1 < bbox.x0 && (s.y0 + s.y1) / 2 > bbox.y0 + (bbox.y1 - bbox.y0) * 0.78;
      const gap = Math.max(s.x0 - bbox.x1, bbox.x0 - s.x1);
      const loose = gap < height * 0.8 && !words.some((w) => !under.includes(w) && within(s, w));
      return !fullStop && (loose || under.some((w) => within(s, w)));
    });
    under.forEach((w) => replaced.add(w));
    const sure = found.sure && !missing;
    out.push({ text: sure ? found.text : UNCLEAR, confidence: sure ? 100 : 0, bbox });
  }
  for (const w of pending) {
    if (replaced.has(w)) continue;
    out.push(HAS_DIGIT.test(bare(w.text)) ? { ...w, text: UNCLEAR, confidence: 0 } : w);
  }
  return out;
}

/** Words of one line in reading order. */
export const lineText = (words: ScanWord[]) =>
  piecesToText(words.map((w) => ({
    str: bare(w.text), x: w.bbox.x0, y: 0, width: w.bbox.x1 - w.bbox.x0, height: w.bbox.y1 - w.bbox.y0,
  }))).replace(/\n+/g, " ");
