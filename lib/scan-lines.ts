import { cropInk, dropSpeck, findShapes, INDIC, isClearDigit, isStop, readNumber, type GrayPage, type Sample, type Shape } from "./digits.ts";
import { piecesToText } from "./lines.ts";
import { foldWithMap } from "./text.ts";

export type Box = { x0: number; y0: number; x1: number; y1: number };
export type ScanWord = { text: string; confidence: number; bbox: Box };
export type ScanLine = { bbox: Box; words: ScanWord[] };
/** A word the user should compare with the original. */
export type Doubt = { text: string; line: string; bbox: Box };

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

/** Of several readings of the same lines, keep the one the model was most confident about. */
export function bestLines(target: ScanLine, readings: ScanLine[][]): ScanLine[] {
  const height = target.bbox.y1 - target.bbox.y0;
  let best: ScanLine[] = [];
  let top = -1;
  for (const lines of readings) {
    const same = lines.filter((l) => overlap(l.bbox.y0, l.bbox.y1, target.bbox.y0, target.bbox.y1) > height * 0.5
      && overlap(l.bbox.x0, l.bbox.x1, target.bbox.x0, target.bbox.x1) > 0);
    const words = same.flatMap((l) => l.words).filter((w) => ARABIC_LETTER.test(w.text));
    const size = words.reduce((n, w) => n + w.text.length, 0);
    const score = size ? words.reduce((n, w) => n + w.confidence * w.text.length, 0) / size : 0;
    if (score > top) { top = score; best = same; }
  }
  return best;
}

/** Words worth checking: unclear numbers, and letters the model was not confident about. */
export function doubtsIn(words: ScanWord[], line: string): Doubt[] {
  return words.filter((w) => w.text === UNCLEAR || (w.confidence < 75 && /[^\s.,:؛،()/*_|-]/.test(bare(w.text))))
    .map((w) => ({ text: bare(w.text), line, bbox: w.bbox }));
}

/** Letters and digits only, with the place each one came from. */
function plain(text: string): { text: string; map: number[] } {
  const { folded, map } = foldWithMap(text);
  const kept = [...folded].flatMap((c, i) => (/[\u0621-\u064Aa-z\d؟]/.test(c) ? [i] : []));
  return { text: kept.map((i) => folded[i]).join(""), map: kept.map((i) => map[i]) };
}

/** Where a doubtful word is in the text, which may have been tidied since. Returns null when it cannot be found. */
export function findDoubt(text: string, doubt: Doubt): [number, number] | null {
  const all = plain(text);
  const line = plain(doubt.line).text;
  const word = plain(doubt.text).text;
  const start = line ? all.text.indexOf(line) : -1;
  if (start === -1) {
    // The user may have changed the line already. A word that appears once is still easy to find.
    const only = word ? all.text.indexOf(word) : -1;
    return only !== -1 && !all.text.includes(word, only + 1) ? [all.map[only], all.map[only + word.length - 1] + 1] : null;
  }
  // A lone sign has no letters to look for, so its whole line is shown.
  const at = word ? all.text.indexOf(word, start) : start;
  return [all.map[at], all.map[at + (word || line).length - 1] + 1];
}

/** Could this word be a number the model misread? Clear Arabic and Latin words are left alone. */
const maybeNumber = (w: ScanWord) => {
  const text = bare(w.text);
  if (isLatin(w)) return false;
  return HAS_DIGIT.test(text) || w.confidence < 60 || !TWO_LETTERS.test(text);
};

function shapesIn(page: GrayPage, box: Box, level?: number, reach?: number): Shape[] {
  const x0 = Math.max(0, box.x0 - 3), y0 = Math.max(0, box.y0 - 3);
  const found = findShapes(cropInk(page, x0, y0, Math.min(page.width, box.x1 + 3), Math.min(page.height, box.y1 + 3), level), reach);
  return found.map((s) => ({ ...s, x0: s.x0 + x0, x1: s.x1 + x0, y0: s.y0 + y0, y1: s.y1 + y0 }));
}

const middle = (b: { x0: number; x1: number }) => (b.x0 + b.x1) / 2;
const within = (s: Shape, w: ScanWord) => middle(s) >= w.bbox.x0 - 2 && middle(s) <= w.bbox.x1 + 2;
const heightOf = (shapes: Shape[]) => Math.max(...shapes.map((s) => s.y1 - s.y0 + 1));

/** Below this height in pixels, one digit looks too much like another. */
const MIN_HEIGHT = 16;

/** Is this part really a piece of the shape, and not of its neighbour? */
const inside = (part: Shape, shape: Shape) =>
  part.x0 >= shape.x0 && part.x1 <= shape.x1 && part.y0 >= shape.y0 && part.y1 <= shape.y1;

/** In a poor copy the stroke of a digit can break. Pieces are joined when together they make a clear digit and apart one is too short. */
function joinBroken(shapes: Shape[], page: GrayPage, line: Box, samples: Sample[]): Shape[] {
  let out = shapes;
  for (const reach of [2, 3, 4]) {
    for (const whole of shapesIn(page, line, undefined, reach)) {
      const parts = out.filter((s) => inside(s, whole));
      const height = whole.y1 - whole.y0 + 1;
      if (parts.length < 2 || parts.length > 5 || !parts.some((s) => s.y1 - s.y0 + 1 < height * 0.7)) continue;
      if (isClearDigit(whole, samples, INDIC)) out = [...out.filter((s) => !parts.includes(s)), whole];
    }
  }
  return out;
}

/** In a blurred scan a digit can touch a bracket or slash. Counting only darker ink pulls them apart. */
function separate(shape: Shape, page: GrayPage, samples: Sample[]): Shape[] {
  for (const share of [0.85, 0.7, 0.55]) {
    const parts = shapesIn(page, shape, page.level * share).filter((s) => s.area > shape.area * 0.04 && inside(s, shape));
    if (parts.length > 1 && parts.length < 5 && parts.every((p) => isClearDigit(p, samples))) return parts;
  }
  const box = { x0: Math.max(0, shape.x0 - 2), y0: Math.max(0, shape.y0 - 2), x1: Math.min(page.width, shape.x1 + 3), y1: Math.min(page.height, shape.y1 + 3) };
  const clean = dropSpeck(cropInk(page, box.x0, box.y0, box.x1, box.y1))
    .map((s) => ({ ...s, x0: s.x0 + box.x0, x1: s.x1 + box.x0, y0: s.y0 + box.y0, y1: s.y1 + box.y0 }));
  const whole = clean.length > 0 && inside(clean[0], shape) && clean[0].area > shape.area * 0.6;
  return whole && isClearDigit(clean[0], samples) ? clean : [shape];
}

/** A single bracket after a list number, as in ١) , is drawn on its left but written after it. */
function written(text: string): string {
  const digits = text.replace(/[()]/g, "");
  if (/^[()][^()]+$/.test(text)) return `${digits})`;
  return /^[^()]+[()]$/.test(text) ? `(${digits}` : text;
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

  const ink = joinBroken(shapesIn(page, line), page, line, samples)
    .filter((s) => s.area > tall * tall * 0.002 && !clear.some((w) => within(s, w)))
    .flatMap((s) => (isClearDigit(s, samples) ? [{ s, digit: true }] : separate(s, page, samples).map((part) => ({ s: part, digit: part !== s }))))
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
      const fullStop = s.x1 < bbox.x0 && isStop(s, run);
      const gap = Math.max(s.x0 - bbox.x1, bbox.x0 - s.x1);
      const loose = gap < height * 0.8 && !words.some((w) => !under.includes(w) && within(s, w));
      return !fullStop && (loose || under.some((w) => within(s, w)));
    });
    // Digits stand side by side. Two in the same place are pieces of one broken shape.
    const stacked = run.some((s, i) => i > 0 && overlap(s.x0, s.x1, run[i - 1].x0, run[i - 1].x1) > Math.min(s.x1 - s.x0, run[i - 1].x1 - run[i - 1].x0) * 0.6);
    const sure = found.sure && !missing && !stacked && height >= MIN_HEIGHT;
    if (!hadDigits && (!sure || /^[٠()/]*$/.test(found.text))) continue;
    under.forEach((w) => replaced.add(w));
    out.push({ text: sure ? written(found.text) : UNCLEAR, confidence: !sure ? 0 : found.close ? 60 : 100, bbox });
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
