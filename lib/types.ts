export type Lang = "ar" | "en";
export type DocType = "decision" | "law" | "circular";
export type Section = "decisions" | "laws" | "circulars";
export type Text = Record<Lang, string>;
export type Paragraphs = Record<Lang, string[]>;

/** The parts of a document that hold text. */
export type DocPart = "title" | "body" | "memo";

export type Doc = {
  id: string;
  type: DocType;
  number: string;
  year: string;
  /** ISO date, or "" when it is not known. */
  date: string;
  reference: string;
  topic: string;
  jobs: string[];
  /** Keys of other documents, such as law/37-2024. */
  related: string[];
  /** True when the document no longer applies. */
  cancelled?: boolean;
  title: Text;
  body: Paragraphs;
  /** Explanatory memorandum. Laws only. */
  memo?: Paragraphs;
  /** Set on documents the user added from a PDF. The text exists in this language only. */
  savedLang?: Lang;
  /** Parts with no English text. They hold the Arabic text in both languages. */
  noEnglish?: DocPart[];
};

export const LANGS: Lang[] = ["ar", "en"];
export const TYPES: DocType[] = ["decision", "law", "circular"];

export const SECTION_OF: Record<DocType, Section> = {
  decision: "decisions",
  law: "laws",
  circular: "circulars",
};

export const TYPE_OF: Record<Section, DocType> = {
  decisions: "decision",
  laws: "law",
  circulars: "circular",
};

export const isLang = (v: string): v is Lang => v === "ar" || v === "en";
export const isSection = (v: string): v is Section => v in TYPE_OF;
/** A decision and a law can share a number and year, so the type is part of the key. */
export const docKey = (doc: Pick<Doc, "type" | "id">) => `${doc.type}/${doc.id}`;
export const docPath = (lang: Lang, doc: Pick<Doc, "type" | "id">) =>
  `/${lang}/${SECTION_OF[doc.type]}/${doc.id}`;
