import type { PDFPageProxy } from "pdfjs-dist";
import { piecesToText, type Piece } from "./lines";
import { startOcr, type OcrReader, type ScanText } from "./ocr";
import type { Doubt } from "./scan-lines";

export type PdfProblem = "not-pdf" | "too-big" | "locked" | "no-text" | "ocr-failed" | "broken";
export class PdfError extends Error {
  constructor(public problem: PdfProblem) { super(problem); }
}

/** `scan` is how much of a scanned page has been recognised, from 0 to 1. */
export type Progress = { page: number; total: number; scan?: number };
/** A picture of a scanned page, to compare with the text. The caller must revoke the image address. */
export type ScanPage = { page: number; image: string; width: number; height: number; doubts: Doubt[] };
export type PdfText = { text: string; scans: ScanPage[] };

const MAX_BYTES = 20 * 1024 * 1024;
/** A page with less text than this is treated as a scan. It may still hold a typed page number. */
const FEW_LETTERS = 40;
const letters = (text: string) => text.replace(/\s/g, "").length;

/** Stop waiting as soon as the user cancels. */
function orCancel<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const stop = () => reject(signal.reason);
    if (signal.aborted) stop();
    signal.addEventListener("abort", stop, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener("abort", stop));
  });
}

async function typedText(page: PDFPageProxy): Promise<string> {
  const content = await page.getTextContent();
  const pieces: Piece[] = [];
  for (const item of content.items) {
    if (!("str" in item)) continue;
    pieces.push({ str: item.str, x: item.transform[4], y: item.transform[5], width: item.width, height: item.height });
  }
  return piecesToText(pieces);
}

/** Draw the page at about 220 dots per inch, which recognition needs. Very large pages are capped to save memory. */
async function drawPage(page: PDFPageProxy): Promise<HTMLCanvasElement> {
  const size = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.min(3, 3500 / Math.max(size.width, size.height)) });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  // "print" keeps drawing when the user moves to another tab.
  await page.render({ canvas, viewport, intent: "print", background: "#fff" }).promise;
  return canvas;
}

/** Reads a PDF inside the browser, scanned pages included. The file is never sent anywhere. */
export async function readPdf(file: File, onProgress: (p: Progress) => void, signal: AbortSignal): Promise<PdfText> {
  if (file.size > MAX_BYTES) throw new PdfError("too-big");
  const data = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder("latin1").decode(data.subarray(0, 1024)).includes("%PDF-")) throw new PdfError("not-pdf");

  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const task = pdfjs.getDocument({ data, wasmUrl: `${window.location.origin}/ocr/pdf-wasm/` });
  let ocr: Promise<OcrReader> | undefined;
  const scans: ScanPage[] = [];

  async function recognise(page: PDFPageProxy, progress: Progress): Promise<ScanText & Omit<ScanPage, "page">> {
    onProgress({ ...progress, scan: 0 });
    const canvas = await drawPage(page);
    try {
      ocr ??= startOcr();
      const reader = await ocr;
      const { width, height } = canvas;
      const picture = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.7));
      const found = await reader.read(canvas, (scan) => { if (!signal.aborted) onProgress({ ...progress, scan }); });
      return { ...found, width, height, image: picture && !signal.aborted ? URL.createObjectURL(picture) : "" };
    } catch {
      throw new PdfError("ocr-failed");
    } finally {
      canvas.width = canvas.height = 0;
    }
  }

  try {
    const pdf = await orCancel(task.promise, signal);
    const pages: string[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const progress = { page: n, total: pdf.numPages };
      onProgress(progress);
      const page = await orCancel(pdf.getPage(n), signal);
      let text = await orCancel(typedText(page), signal);
      if (letters(text) < FEW_LETTERS) {
        const seen = await orCancel(recognise(page, progress), signal);
        if (letters(seen.text) > letters(text)) {
          text = seen.text;
          scans.push({ page: n, image: seen.image, width: seen.width, height: seen.height, doubts: seen.doubts });
        } else URL.revokeObjectURL(seen.image);
      }
      pages.push(text);
      page.cleanup();
    }
    const text = pages.join("\n\n").trim();
    if (letters(text) < 20) throw new PdfError("no-text");
    return { text, scans };
  } catch (error) {
    for (const s of scans) URL.revokeObjectURL(s.image);
    if (signal.aborted || error instanceof PdfError) throw error;
    throw new PdfError((error as Error)?.name === "PasswordException" ? "locked" : "broken");
  } finally {
    ocr?.then((reader) => reader.close(), () => {});
    void task.destroy();
  }
}
