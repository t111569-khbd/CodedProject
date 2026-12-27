import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocReader } from "@/components/DocReader";
import { SavedDocument } from "@/components/SavedDocument";
import { DOCUMENTS, findDocument } from "@/data/documents";
import { citation } from "@/lib/format";
import { isLang, isSection, SECTION_OF } from "@/lib/types";

type Props = PageProps<"/[lang]/[section]/[id]">;

export const generateStaticParams = () => DOCUMENTS.map((d) => ({ section: SECTION_OF[d.type], id: d.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, id } = await params;
  const doc = findDocument(id);
  return isLang(lang) && doc ? { title: `${citation(doc, lang)}: ${doc.title[lang]}` } : {};
}

export default async function DocumentPage({ params }: Props) {
  const { lang, section, id } = await params;
  if (!isLang(lang) || !isSection(section)) notFound();
  // Documents added by the user live in the browser, so the server cannot look them up.
  if (id.startsWith("my-")) return <SavedDocument id={id} lang={lang} />;
  const doc = findDocument(id);
  if (!doc || SECTION_OF[doc.type] !== section) notFound();
  return <DocReader doc={doc} lang={lang} />;
}
