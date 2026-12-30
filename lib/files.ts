import type { Lang } from "./types.ts";

/** Rules for stored files. The bucket settings in Supabase hold the same types and size. */
export type FileKind = "document" | "mine";
export const isFileKind = (v: string): v is FileKind => v === "document" || v === "mine";
export type StoredFile = { id: number; name: string; size: number; path: string; created_at: string };
export type FileProblem = "type" | "empty" | "tooBig" | "content" | "failed";

export const MAX_FILE = 10 * 1024 * 1024;
const OFFICE = "application/vnd.openxmlformats-officedocument.";
export const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword", docx: `${OFFICE}wordprocessingml.document`, txt: "text/plain",
  xls: "application/vnd.ms-excel", xlsx: `${OFFICE}spreadsheetml.sheet`, csv: "text/csv",
  ppt: "application/vnd.ms-powerpoint", pptx: `${OFFICE}presentationml.presentation`,
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
};
/** For the file chooser. */
export const ACCEPT = Object.keys(FILE_TYPES).map((x) => `.${x}`).join(",");

export const extensionOf = (name: string) => /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase() ?? "";

export function checkFile({ name, size }: { name: string; size: number }): FileProblem | undefined {
  if (!Object.hasOwn(FILE_TYPES, extensionOf(name))) return "type";
  if (!size) return "empty";
  if (size > MAX_FILE) return "tooBig";
}

const PICTURE_TYPES = ["jpg", "jpeg", "png", "webp"];
export const PICTURE_ACCEPT = PICTURE_TYPES.map((x) => `.${x}`).join(",");
export const checkPicture = (file: { name: string; size: number }): FileProblem | undefined =>
  PICTURE_TYPES.includes(extensionOf(file.name)) ? checkFile(file) : "type";

const STARTS: Record<string, number[]> = {
  pdf: [0x25, 0x50, 0x44, 0x46], png: [0x89, 0x50, 0x4e, 0x47], jpg: [0xff, 0xd8, 0xff], jpeg: [0xff, 0xd8, 0xff], webp: [0x52, 0x49, 0x46, 0x46],
  docx: [0x50, 0x4b], xlsx: [0x50, 0x4b], pptx: [0x50, 0x4b], doc: [0xd0, 0xcf, 0x11, 0xe0], xls: [0xd0, 0xcf, 0x11, 0xe0], ppt: [0xd0, 0xcf, 0x11, 0xe0],
};

/** Refuses a file whose content is not what its extension says, such as a program renamed to .pdf. */
export function matchesType(name: string, bytes: Uint8Array): boolean {
  const start = STARTS[extensionOf(name)];
  if (start) return start.every((x, i) => bytes[i] === x);
  // Text files saved as UTF-16 start with FF FE or FE FF. Other text has no zero bytes.
  return (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff) || !bytes.includes(0);
}

/** The name to show and download. Long names are shortened, and the extension stays. */
export function cleanName(name: string): string {
  const clean = name.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/[\\/]/g, "-").trim();
  if (clean.length <= 200) return clean;
  const end = `.${extensionOf(clean)}`;
  return clean.slice(0, 200 - end.length) + end;
}

export function sizeLabel(size: number, lang: Lang): string {
  const [value, unit] = size >= 1024 * 1024 ? [size / 1024 / 1024, lang === "ar" ? "ميغابايت" : "MB"] : [Math.max(size / 1024, 0.1), lang === "ar" ? "كيلوبايت" : "KB"];
  return `${value >= 10 ? Math.round(value) : Math.round(value * 10) / 10} ${unit}`;
}
