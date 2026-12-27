import type { Page, Worker } from "tesseract.js";
import { inkLevel, type GrayPage, type Sample } from "./digits";
import { fixNumbers, lineText, mergeLine, mostlyArabic, type ScanLine } from "./scan-lines";

export type OcrReader = {
  read: (image: HTMLCanvasElement, onProgress: (share: number) => void) => Promise<string>;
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

const linesOf = (page: Page): ScanLine[] => (page.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines));

/** Reads Arabic and English scans. All files come from this site and the image stays in the browser. */
export async function startOcr(): Promise<OcrReader> {
  const { createWorker, OEM } = await import("tesseract.js");
  let report: (share: number) => void = () => {};
  let closed = false;
  const base = `${window.location.origin}/ocr`;
  const workers: Worker[] = [];
  async function start(langs: string[], from: number): Promise<Worker> {
    const worker = await createWorker(langs, OEM.LSTM_ONLY, {
      workerPath: `${base}/worker.min.js`,
      corePath: base,
      langPath: base,
      workerBlobURL: false,
      logger: (m) => { if (m.status === "recognizing text") report(from + m.progress / 2); },
      errorHandler: () => {},
    });
    workers.push(worker);
    if (closed) void worker.terminate();
    return worker;
  }
  const twoLanguages = await start(["ara", "eng"], 0);
  let arabic: Promise<[Worker, Sample[]]> | undefined;

  return {
    async read(image, onProgress) {
      report = onProgress;
      const { data } = await twoLanguages.recognize(image, {}, { blocks: true, text: true });
      if (!mostlyArabic(data.text)) return data.text.trim();

      arabic ??= Promise.all([start(["ara"], 0.5), loadSamples()]);
      const [worker, samples] = await arabic;
      const arabicLines = linesOf((await worker.recognize(image, {}, { blocks: true, text: true })).data);
      const page = grayPage(image);
      return (data.blocks ?? [])
        .flatMap((b) => b.paragraphs)
        .map((p) => p.lines.map((line) => lineText(fixNumbers(mergeLine(line, arabicLines), line.bbox, page, samples))).join("\n"))
        .join("\n\n");
    },
    close() {
      closed = true;
      for (const w of workers) void w.terminate();
    },
  };
}
