import type { GrayPage } from "./digits.ts";
import type { Box, ScanLine, ScanWord } from "./scan-lines.ts";

const WHITE = 255;

/** Erase long ruled lines and tiny specks. They are not text, but recognition tries to read them. */
export function removeMarks(page: GrayPage): GrayPage {
  const { width, height, level } = page;
  const gray = page.gray.slice();
  const seen = new Uint8Array(gray.length);
  const stack: number[] = [];
  for (let start = 0; start < gray.length; start++) {
    if (seen[start] || page.gray[start] > level) continue;
    const pixels = [start];
    stack.push(start);
    seen[start] = 1;
    let x0 = width, y0 = height, x1 = 0, y1 = 0;
    while (stack.length) {
      const p = stack.pop()!;
      const x = p % width, y = (p - x) / width;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy, n = ny * width + nx;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height || seen[n] || page.gray[n] > level) continue;
        seen[n] = 1;
        stack.push(n);
        pixels.push(n);
      }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const speck = Math.max(w, h) <= 3 && pixels.length <= 6;
    const rule = (w > width * 0.25 && h < height * 0.02) || (h > height * 0.25 && w < width * 0.02);
    if (!speck && !rule) continue;
    // Also clear the soft edge around the mark.
    for (const p of pixels) {
      const x = p % width, y = (p - x) / width;
      for (let ny = Math.max(0, y - 1); ny <= Math.min(height - 1, y + 1); ny++) {
        for (let nx = Math.max(0, x - 1); nx <= Math.min(width - 1, x + 1); nx++) gray[ny * width + nx] = WHITE;
      }
    }
  }
  return { width, height, gray, level };
}

type Strip = { box: Box; from: Int32Array };
export type Shortened = { page: GrayPage; restore: (lines: ScanLine[]) => ScanLine[] };

/**
 * Headings often stretch the join between letters (لســنة), and heavy fonts then read as extra letters.
 * This draws every line again with long flat joins made short, and remembers where each column came from.
 */
export function shortenJoins(page: GrayPage, lines: Box[]): Shortened {
  const gray = new Uint8Array(page.gray.length).fill(WHITE);
  const strips: Strip[] = [];
  for (const line of lines) {
    const x0 = Math.max(0, line.x0 - 4), x1 = Math.min(page.width, line.x1 + 5);
    const y0 = Math.max(0, line.y0 - 4), y1 = Math.min(page.height, line.y1 + 5);
    const tall = y1 - y0;
    const keep = Math.max(3, Math.round(tall * 0.08));
    // Columns whose only ink is one thin stroke.
    const bars: ([number, number] | null)[] = [];
    for (let x = x0; x < x1; x++) {
      let runs = 0, top = -1, end = -1, inside = false;
      for (let y = y0; y < y1; y++) {
        const ink = page.gray[y * page.width + x] <= page.level;
        if (ink && !inside) { runs++; top = y; }
        if (ink) end = y;
        inside = ink;
      }
      bars.push(runs === 1 && end - top < tall * 0.3 ? [top, end] : null);
    }
    const flat = Math.max(1, tall * 0.03);
    const from = new Int32Array(page.width).fill(-1);
    let target = x1 - 1;
    for (let i = bars.length - 1; i >= 0;) {
      let j = i;
      const bar = bars[i];
      while (bar && j >= 0 && bars[j] && Math.abs(bars[j]![0] - bar[0]) <= flat && Math.abs(bars[j]![1] - bar[1]) <= flat) j--;
      const length = Math.max(1, i - j);
      for (let k = 0; k < Math.min(length, keep); k++, target--) {
        const source = x0 + i - k;
        from[target] = source;
        for (let y = y0; y < y1; y++) {
          const at = y * page.width;
          gray[at + target] = Math.min(gray[at + target], page.gray[at + source]);
        }
      }
      i -= length;
    }
    // Columns left empty by the shortening belong to the start of the line.
    for (let x = target; x >= 0; x--) from[x] = x0;
    for (let x = x1; x < page.width; x++) from[x] = x1;
    strips.push({ box: line, from });
  }

  const stripAt = (box: Box) => {
    const middle = (box.y0 + box.y1) / 2;
    return strips.reduce<Strip | undefined>((best, s) => {
      const far = (o: Strip) => Math.abs((o.box.y0 + o.box.y1) / 2 - middle) + (box.x0 > o.box.x1 || box.x1 < o.box.x0 ? page.height : 0);
      return !best || far(s) < far(best) ? s : best;
    }, undefined);
  };
  const back = (box: Box, strip: Strip): Box => ({
    ...box, x0: strip.from[Math.max(0, box.x0)], x1: strip.from[Math.min(page.width - 1, box.x1)],
  });
  return {
    page: { ...page, gray },
    restore: (found) => found.flatMap((line) => {
      const strip = stripAt(line.bbox);
      return strip ? [{ bbox: back(line.bbox, strip), words: line.words.map((w): ScanWord => ({ ...w, bbox: back(w.bbox, strip) })) }] : [];
    }),
  };
}
