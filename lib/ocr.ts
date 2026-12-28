import type { Page, Worker } from "tesseract.js";
import { inkLevel, type GrayPage, type Sample } from "./digits";
import { removeMarks, shortenJoins } from "./clean-scan";
import { bestLines, doubtsIn, fixNumbers, lineText, mergeLine, mostlyArabic, type Doubt, type ScanLine } from "./scan-lines";

export type ScanText = { text: string; doubts: Doubt[] };
export type OcrReader = {
  read: (image: HTMLCanvasElement, onProgress: (share: number) => void) => Promise<ScanText>;
  close: () => void;
};

/** Samples are stored as one byte per grid cell. */
async function loadSamples(): Promise<Sample[]> {
  const { default: stored } = await import("@/data/digit-samples.json");
  return stored.map(([char, font, cells]) => {
    const vector = Float32Array.from(atob(cells), (c) => c.charCodeAt(0));
    const length = Math.hypot(...vector) || 1;
    return { char, font, vector: vector.map((n) => n / length) };
  });
}

function grayPage(canvas: HTMLCanvasElement): GrayPage {
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);
  const gray = new Uint8Array(width * height);
  for (let i = 0; i < gray.length; i++) gray[i] = data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11;
  return { width, height, gray, level: inkLevel(gray) };
}

function toCanvas({ width, height, gray }: GrayPage): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pixels = new ImageData(width, height);
  for (let i = 0; i < gray.length; i++) {
    pixels.data.fill(gray[i], i * 4, i * 4 + 3);
    pixels.data[i * 4 + 3] = 255;
  }
  canvas.getContext("2d")!.putImageData(pixels, 0, 0);
  return canvas;
}

const linesOf = (page: Page): ScanLine[] => (page.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines));

/** Reads Arabic and English scans. All files come from this site and the image stays in the browser. */
export async function startOcr(): Promise<OcrReader> {
  const { createWorker, OEM } = await import("tesseract.js");
  let report: (share: number) => void = () => {};
  let closed = false;
  const base = `${window.location.origin}/ocr`;
  const workers: Worker[] = [];
  /** Each page is read up to three times. This is where the current reading starts, from 0 to 1. */
  let from = 0;
  async function start(langs: string[]): Promise<Worker> {
    const worker = await createWorker(langs, OEM.LSTM_ONLY, {
      workerPath: `${base}/worker.min.js`,
      corePath: base,
      langPath: base,
      workerBlobURL: false,
      logger: (m) => { if (m.status === "recognizing text") report(from + m.progress / 3); },
      errorHandler: () => {},
    });
    workers.push(worker);
    if (closed) void worker.terminate();
    return worker;
  }
  const twoLanguages = await start(["ara", "eng"]);
  let arabic: Promise<[Worker, Sample[]]> | undefined;

  return {
    async read(image, onProgress) {
      report = onProgress;
      const output = { blocks: true, text: true };
      const page = removeMarks(grayPage(image));
      const clean = toCanvas(page);
      from = 0;
      const { data } = await twoLanguages.recognize(clean, {}, output);
      const paragraphs = (data.blocks ?? []).flatMap((b) => b.paragraphs);
      const doubts: Doubt[] = [];
      if (!mostlyArabic(data.text)) {
        for (const line of paragraphs.flatMap((p) => p.lines)) doubts.push(...doubtsIn(line.words, line.text.trim()));
        return { text: data.text.trim(), doubts };
      }

      arabic ??= Promise.all([start(["ara"]), loadSamples()]);
      const [worker, samples] = await arabic;
      from = 1 / 3;
      const asDrawn = linesOf((await worker.recognize(clean, {}, output)).data);
      from = 2 / 3;
      const short = shortenJoins(page, linesOf(data).map((l) => l.bbox));
      const shortened = short.restore(linesOf((await worker.recognize(toCanvas(short.page), {}, output)).data));

      const text = paragraphs.map((p) => p.lines.map((line) => {
        const words = fixNumbers(mergeLine(line, bestLines(line, [asDrawn, shortened])), line.bbox, page, samples);
        const written = lineText(words);
        doubts.push(...doubtsIn(words, written));
        return written;
      }).join("\n")).join("\n\n");
      return { text, doubts };
    },
    close() {
      closed = true;
      for (const w of workers) void w.terminate();
    },
  };
}
