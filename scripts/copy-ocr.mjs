// Copies the text recognition files into public/ocr, so scans are read without any outside server.
import { cpSync, mkdirSync, rmSync } from "node:fs";

const from = (path) => new URL(`../node_modules/${path}`, import.meta.url);
const to = (path) => new URL(`../public/ocr/${path}`, import.meta.url);

rmSync(to(""), { recursive: true, force: true });
mkdirSync(to(""), { recursive: true });
cpSync(from("tesseract.js/dist/worker.min.js"), to("worker.min.js"));
for (const kind of ["", "-simd", "-relaxedsimd"]) {
  cpSync(from(`tesseract.js-core/tesseract-core${kind}-lstm.wasm.js`), to(`tesseract-core${kind}-lstm.wasm.js`));
}
for (const lang of ["ara", "eng"]) {
  cpSync(from(`@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`), to(`${lang}.traineddata.gz`));
}
cpSync(from("pdfjs-dist/wasm"), to("pdf-wasm"), { recursive: true });
