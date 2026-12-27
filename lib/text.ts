/** Text helpers shared by search, highlighting and PDF reading. */

const CHAR_MAP: Record<string, string> = {
  أ: "ا", إ: "ا", آ: "ا", ٱ: "ا", ى: "ي", ة: "ه", ؤ: "و", ئ: "ي",
};

/** Normalise one character. Returns "" for marks that search should ignore. */
function foldChar(ch: string): string {
  if (/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/.test(ch)) return "";
  const code = ch.charCodeAt(0);
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0);
  return CHAR_MAP[ch] ?? ch.toLowerCase();
}

/** Fold text and remember where each folded character came from. */
export function foldWithMap(text: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    for (const c of foldChar(text[i])) {
      folded += c;
      map.push(i);
    }
  }
  return { folded, map };
}

export const fold = (text: string) => foldWithMap(text).folded;

/** Arabic-Indic digits to 0-9. */
export const latinDigits = (text: string) =>
  text.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/** Hide anything that looks like a 12-digit civil ID, also when it is spaced or dashed. */
export function maskCivilIds(text: string): { text: string; count: number } {
  let count = 0;
  const masked = text.replace(/(?<![\d\u0660-\u0669])[\d\u0660-\u0669](?:[ \-]?[\d\u0660-\u0669]){11}(?![\d\u0660-\u0669])/g, () => {
    count++;
    return "************";
  });
  return { text: masked, count };
}
