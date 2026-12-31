import type { Lang } from "./types";

/** Makes a Word file inside the browser. The package loads only when it is needed. */
export async function toWord(title: string, lines: string[], lang: Lang): Promise<Blob> {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx");
  const ar = lang === "ar";
  const font = ar ? "Arial" : "Calibri";
  const run = (text: string, size: number, bold = false) => new TextRun({ text, size, bold, rightToLeft: ar, font, color: "000000" });
  return Packer.toBlob(new Document({
    title,
    sections: [{
      children: [
        new Paragraph({ heading: HeadingLevel.HEADING_1, bidirectional: ar, spacing: { after: 240 }, children: [run(title, 32, true)] }),
        ...lines.map((x) => new Paragraph({ bidirectional: ar, spacing: { after: 160, line: 340 }, children: [run(x, 26)] })),
      ],
    }],
  }));
}
