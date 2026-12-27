export type Piece = { str: string; x: number; y: number; width: number; height: number };

const RTL = /[\u0590-\u08FF\uFB1D-\uFEFC]/;

/**
 * Put the pieces of one PDF page back into reading order.
 * Pieces at the same height form a line. Arabic lines are read from the right.
 */
export function piecesToText(pieces: Piece[]): string {
  const lines: { y: number; height: number; items: Piece[] }[] = [];
  for (const p of [...pieces].sort((a, b) => b.y - a.y)) {
    if (!p.str.trim()) continue;
    const line = lines.find((l) => Math.abs(l.y - p.y) < Math.max(3, Math.min(l.height, p.height) * 0.45));
    if (line) line.items.push(p);
    else lines.push({ y: p.y, height: p.height || 10, items: [p] });
  }

  let out = "";
  let previous: (typeof lines)[number] | undefined;
  for (const line of lines) {
    const rtl = line.items.filter((i) => RTL.test(i.str)).length > 0;
    line.items.sort((a, b) => (rtl ? b.x + b.width - (a.x + a.width) : a.x - b.x));
    if (rtl) keepLatinRuns(line.items);
    let text = "";
    line.items.forEach((item, i) => {
      const before = line.items[i - 1];
      if (before) {
        const gap = Math.max(before.x, item.x) - Math.min(before.x + before.width, item.x + item.width);
        if (gap > Math.max(0.8, item.height * 0.12) || /\s$/.test(before.str) || /^\s/.test(item.str)) text += " ";
      }
      text += item.str.trim();
    });
    if (previous) out += previous.y - line.y > Math.max(previous.height, line.height) * 2.1 ? "\n\n" : "\n";
    out += text;
    previous = line;
  }
  return out;
}

/** Numbers and English inside an Arabic line still read from the left. */
function keepLatinRuns(items: Piece[]) {
  let start = -1;
  for (let i = 0; i <= items.length; i++) {
    const latin = i < items.length && !RTL.test(items[i].str) && /[A-Za-z0-9]/.test(items[i].str);
    if (latin && start === -1) start = i;
    if (!latin && start !== -1) {
      items.splice(start, i - start, ...items.slice(start, i).reverse());
      start = -1;
    }
  }
}
