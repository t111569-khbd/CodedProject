/**
 * Reads Arabic-Indic numbers (٠١٢٣٤٥٦٧٨٩) from a scanned page.
 * The Arabic recognition model does not know the digits ٢ to ٩, so each shape is compared
 * with stored samples of the digits in several fonts. An unclear shape is never guessed.
 */
export type Bitmap = { width: number; height: number; on: Uint8Array };
/** A page in grey, with the level that separates ink from paper. */
export type GrayPage = { width: number; height: number; gray: Uint8Array; level: number };
export type Shape = { x0: number; y0: number; x1: number; y1: number; area: number; vector: Float32Array };
export type Sample = { char: string; font: string; vector: Float32Array };
export type NumberRead = { text: string; script: "indic" | "latin"; sure: boolean; close: boolean };

export const INDIC = "٠١٢٣٤٥٦٧٨٩";
export const LATIN = "0123456789";
export const MARKS = "/()";
const GRID = 16;

/** Otsu's method: pick the grey level that best separates ink from paper. */
export function inkLevel(gray: Uint8Array): number {
  const histogram = new Float64Array(256);
  for (const g of gray) histogram[g]++;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * histogram[i];
  let below = 0, sumBelow = 0, best = -1, level = 128;
  for (let i = 0; i < 256; i++) {
    below += histogram[i];
    const above = gray.length - below;
    if (!below || !above) continue;
    sumBelow += i * histogram[i];
    const spread = below * above * (sumBelow / below - (sum - sumBelow) / above) ** 2;
    if (spread > best) { best = spread; level = i; }
  }
  return level;
}

/** Ink inside one part of the page. */
export function cropInk(page: GrayPage, x0: number, y0: number, x1: number, y1: number, level = page.level): Bitmap {
  const width = Math.max(0, x1 - x0), height = Math.max(0, y1 - y0);
  const on = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    on[y * width + x] = page.gray[(y + y0) * page.width + x + x0] <= level ? 1 : 0;
  }
  return { width, height, on };
}

/** Separate the ink into connected shapes. A larger reach also connects pieces with a small gap between them. */
export function findShapes({ width, height, on }: Bitmap, reach = 1): Shape[] {
  const seen = new Uint8Array(on.length);
  const shapes: Shape[] = [];
  for (let start = 0; start < on.length; start++) {
    if (!on[start] || seen[start]) continue;
    const pixels = [start];
    seen[start] = 1;
    let x0 = width, y0 = height, x1 = 0, y1 = 0;
    for (let i = 0; i < pixels.length; i++) {
      const x = pixels[i] % width, y = (pixels[i] - x) / width;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || !on[n] || seen[n]) continue;
        seen[n] = 1;
        pixels.push(n);
      }
    }
    shapes.push({ x0, y0, x1, y1, area: pixels.length, vector: describe(pixels, width, x0, y0, x1, y1) });
  }
  return shapes;
}

/** Shrink a shape to a small grid, keeping its proportions, and soften it so font weight matters less. */
function describe(pixels: number[], width: number, x0: number, y0: number, x1: number, y1: number): Float32Array {
  const size = Math.max(x1 - x0, y1 - y0) + 1;
  const scale = (GRID - 2) / size;
  const left = (GRID - (x1 - x0 + 1) * scale) / 2, top = (GRID - (y1 - y0 + 1) * scale) / 2;
  const out = new Float32Array(GRID * GRID);
  for (const p of pixels) {
    const x = p % width, y = (p - x) / width;
    // Spread every pixel over the nearest four cells.
    const gx = left + (x - x0 + 0.5) * scale - 0.5, gy = top + (y - y0 + 0.5) * scale - 0.5;
    const cx = Math.floor(gx), cy = Math.floor(gy);
    for (const [ix, iy] of [[cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1]]) {
      if (ix < 0 || iy < 0 || ix >= GRID || iy >= GRID) continue;
      out[iy * GRID + ix] += (1 - Math.abs(gx - ix)) * (1 - Math.abs(gy - iy));
    }
  }
  return normalise(soften(out));
}

function soften(grid: Float32Array): Float32Array {
  const out = new Float32Array(grid.length);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    let total = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < GRID && ny < GRID) total += grid[ny * GRID + nx] * (dx ? 1 : 2) * (dy ? 1 : 2);
    }
    out[y * GRID + x] = total;
  }
  return out;
}

export function normalise(v: Float32Array): Float32Array {
  let sum = 0;
  for (const n of v) sum += n * n;
  const length = Math.sqrt(sum) || 1;
  return v.map((n) => n / length);
}

type Match = { char: string; score: number; second: number };

/** Best character for a shape, and how close the next different character came. */
export function matchShape(shape: Shape, samples: Sample[], allowed: string): Match {
  const best = new Map<string, number>();
  for (const s of samples) {
    if (!allowed.includes(s.char)) continue;
    let score = 0;
    for (let i = 0; i < s.vector.length; i++) score += s.vector[i] * shape.vector[i];
    if (score > (best.get(s.char) ?? 0)) best.set(s.char, score);
  }
  const ranked = [...best].sort((a, b) => b[1] - a[1]);
  return { char: ranked[0]?.[0] ?? "", score: ranked[0]?.[1] ?? 0, second: ranked[1]?.[1] ?? 0 };
}

// Measured on 712 rough drawings of digits in 12 fonts that have no samples: 89% read, 0.7% wrong.
const MIN_SCORE = 0.95;
const MIN_LEAD = 0.012;
/** Below this lead the number is written, but shown to the user as doubtful. */
const SAFE_LEAD = 0.015;
/** Digits and marks with the same outline when size and place are ignored. */
const LOOKALIKES = ["٠٥", "١" + MARKS];
/** Brackets only around a number and slashes only between numbers. */
const SHAPE_OF_NUMBER = /^\(?[\d٠-٩]+(?:\/[\d٠-٩]+)*\)?$/;

/** Is this shape clearly an Arabic-Indic digit, a bracket or a slash? */
export function isClearDigit(shape: Shape, samples: Sample[], among = INDIC + MARKS): boolean {
  const m = matchShape(shape, samples, INDIC + MARKS);
  if (m.score < MIN_SCORE || !among.includes(m.char)) return false;
  // Lookalikes are told apart later, by their size and place in the number.
  const alike = LOOKALIKES.find((group) => group.includes(m.char)) ?? m.char;
  const others = [...INDIC + MARKS].filter((c) => !alike.includes(c)).join("");
  return m.score - matchShape(shape, samples, others).score >= MIN_LEAD;
}

/** A comma or full stop at the end of a number. Zero (٠) is also a dot, but it sits higher, at mid height. */
export function isStop(shape: Shape, number: Shape[]): boolean {
  const tallest = Math.max(...number.map((s) => s.y1 - s.y0 + 1));
  const full = number.filter((s) => s.y1 - s.y0 + 1 > tallest * 0.45).sort((a, b) => a.y1 - b.y1);
  // The middle one, because slashes and brackets reach lower than digits.
  const usual = full[(full.length - 1) >> 1];
  if (!usual || shape.y1 - shape.y0 + 1 > (usual.y1 - usual.y0 + 1) * 0.5) return false;
  return (shape.y0 + shape.y1) / 2 > usual.y1 - (usual.y1 - usual.y0) * 0.25;
}

/** A digit can touch a speck of dirt. Wearing the ink down by one pixel lets go of it. */
export function dropSpeck(ink: Bitmap): Shape[] {
  const { width, height, on } = ink;
  const worn = on.map((v, i) => {
    const x = i % width;
    return v && x > 0 && x < width - 1 && i >= width && i < on.length - width && on[i - 1] && on[i + 1] && on[i - width] && on[i + width] ? 1 : 0;
  });
  const parts = findShapes({ width, height, on: worn }).sort((a, b) => b.area - a.area);
  if (parts.length < 2 || parts[1].area > parts[0].area * 0.35) return [];
  // Give the main part its lost edge back.
  const main = parts[0];
  const grown = on.map((v, i) => {
    const x = i % width, y = (i - x) / width;
    if (!v || x < main.x0 - 1 || x > main.x1 + 1 || y < main.y0 - 1 || y > main.y1 + 1) return 0;
    return worn[i] || worn[i - 1] || worn[i + 1] || worn[i - width] || worn[i + width] ? 1 : 0;
  });
  return findShapes({ width, height, on: grown }).sort((a, b) => b.area - a.area).slice(0, 1);
}

/** Read one word as a number. Returns null when any shape is clearly not a digit or a mark. */
export function readNumber(shapes: Shape[], samples: Sample[]): NumberRead | null {
  const tallest = Math.max(...shapes.map((s) => s.y1 - s.y0 + 1));
  const used = shapes
    .filter((s) => s.area > tallest * tallest * 0.004)
    .sort((a, b) => a.x0 - b.x0)
    // A comma or full stop after the number is on the left, because the line runs right to left.
    .filter((s, i, all) => !(i === 0 && all.length > 1 && isStop(s, all.slice(1))));
  if (!used.length || used.length > 14) return null;

  const heightOf = (s: Shape) => s.y1 - s.y0 + 1;
  const isMark = (s: Shape) => MARKS.includes(matchShape(s, samples, INDIC + LATIN + MARKS).char);
  const digitHeight = Math.max(0, ...used.filter((s, i) => !(isMark(s) && (i === 0 || i === used.length - 1 || heightOf(s) > tallest * 0.9))).map(heightOf));

  const attempt = (digits: string) => {
    const matches = used.map((s, i) => {
      // A slash stands between digits, and brackets stand at the ends.
      const marks = i === 0 || i === used.length - 1 ? "()" : "/";
      // The zero ٠ is a dot, about half as tall as the other digits.
      const size = heightOf(s) / digitHeight;
      const fitting = digits !== INDIC || used.length === 1 ? digits
        : size < 0.55 ? "٠" : size > 0.62 ? digits.replace("٠", "") : digits;
      return matchShape(s, samples, fitting + marks);
    });
    return {
      text: matches.map((m) => m.char).join(""),
      low: Math.min(...matches.map((m) => m.score)),
      mean: matches.reduce((n, m) => n + m.score, 0) / matches.length,
      lead: Math.min(...matches.map((m) => m.score - m.second)),
    };
  };
  const indic = attempt(INDIC);
  const latin = attempt(LATIN);
  const pick = indic.mean >= latin.mean ? indic : latin;
  // A slash or bracket is at least as tall as the digits. A shorter one is a piece of something else.
  const shortMark = used.some((s, i) => MARKS.includes(pick.text[i]) && heightOf(s) < digitHeight * 0.95);
  if (pick.low < 0.7 || !/\d|[٠-٩]/.test(pick.text)) return null;
  return {
    text: pick.text,
    script: pick === indic ? "indic" : "latin",
    close: pick.lead < SAFE_LEAD,
    sure: !shortMark && pick.low >= MIN_SCORE && pick.lead >= MIN_LEAD && SHAPE_OF_NUMBER.test(pick.text),
  };
}
