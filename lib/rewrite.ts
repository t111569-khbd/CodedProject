import type { Doc, Lang } from "./types.ts";
import { citation } from "./format.ts";

export const STYLES = ["plain", "points", "letter"] as const;
export type Style = (typeof STYLES)[number];

// Fixed wording swaps. Longer phrases come first so they win.
const PLAIN: Record<Lang, [RegExp, string][]> = {
  ar: [
    [/بناءً على ما تقتضيه مصلحة العمل/g, "حسب حاجة العمل"],
    [/خلال مدة لا تتجاوز/g, "خلال"],
    [/وفقاً لأحكام/g, "حسب"],
    [/المنصوص عليها في/g, "المذكورة في"],
    [/اعتباراً من/g, "ابتداءً من"],
    [/يتعين على/g, "يجب على"],
    [/لا يجوز لل/g, "لا يحق لل"],
    [/لا يجوز/g, "يُمنع"],
    [/(?<![\u0600-\u06FF])يجوز/g, "يمكن"],
    [/بموجب/g, "بناءً على"],
    [/يُعمل ب/g, "يبدأ العمل ب"],
  ],
  en: [
    [/\bwhere the interest of work requires it\b/gi, "when work needs it"],
    [/\bwithin a period not exceeding\b/gi, "within"],
    [/\bin accordance with\b/gi, "as required by"],
    [/\bin the event that\b/gi, "if"],
    [/\bwith effect from\b/gi, "from"],
    [/\bpursuant to\b/gi, "based on"],
    [/\bprior to\b/gi, "before"],
    [/\bprovided that\b/gi, "as long as"],
    [/\bNo person shall be\b/g, "Nobody may be"],
    [/\bNo penalty shall be\b/g, "No penalty may be"],
    [/\bshall\b/gi, "must"],
    [/\bset out in\b/gi, "listed in"],
  ],
};

export function toPlain(text: string, lang: Lang): string {
  let out = text;
  for (const [from, to] of PLAIN[lang]) {
    out = out.replace(from, (m) => (/^[A-Z]/.test(m) ? to[0].toUpperCase() + to.slice(1) : to));
  }
  return out;
}

const sentences = (text: string) =>
  text.split(/(?<=[.؟?!])\s+|\n+/).map((s) => s.trim()).filter(Boolean);

export function rewrite(paragraphs: string[], style: Style, doc: Doc, lang: Lang): string {
  const plain = paragraphs.map((p) => toPlain(p, lang));
  if (style === "plain") return plain.join("\n\n");
  const points = plain.flatMap(sentences).map((s) => `• ${s.replace(/\.$/, "")}`).join("\n");
  if (style === "points") return points;
  const cite = citation(doc, lang);
  return lang === "ar"
    ? `تحية طيبة وبعد،\n\nبالإشارة إلى ${cite} بشأن «${doc.title.ar}»، نود إفادتكم بما يلي:\n\n${points}\n\nللعلم والعمل بما ورد أعلاه.\n\nوتفضلوا بقبول فائق الاحترام`
    : `Greetings,\n\nWith reference to ${cite} on “${doc.title.en}”, please note the following:\n\n${points}\n\nFor your information and action.\n\nKind regards`;
}
