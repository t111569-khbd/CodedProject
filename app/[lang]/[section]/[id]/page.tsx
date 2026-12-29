import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocReader } from "@/components/DocReader";
import { SavedDocument } from "@/components/SavedDocument";
import { loadDocs } from "@/lib/db";
import { citation } from "@/lib/format";
import { docKey, isLang, isSection, SECTION_OF, TYPE_OF } from "@/lib/types";

type Props = PageProps<"/[lang]/[section]/[id]">;

const findDoc = async (section: string, id: string) =>
  isSection(section) ? (await loadDocs()).find((d) => d.type === TYPE_OF[section] && d.id === id) : undefined;

export const generateStaticParams = async () => (await loadDocs()).map((d) => ({ section: SECTION_OF[d.type], id: d.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, section, id } = await params;
  if (id.startsWith("my-")) return {};
  const doc = await findDoc(section, id);
  return isLang(lang) && doc ? { title: `${citation(doc, lang)}: ${doc.title[lang]}` } : {};
}

export default async function DocumentPage({ params }: Props) {
  const { lang, section, id } = await params;
  if (!isLang(lang) || !isSection(section)) notFound();
  // Documents added by the user live in the browser, so the server cannot look them up.
  if (id.startsWith("my-")) return <SavedDocument id={id} lang={lang} />;
  const doc = await findDoc(section, id);
  if (!doc) notFound();
  const related = (await loadDocs()).filter((d) => doc.related.includes(docKey(d)));
  return <DocReader doc={doc} related={related} lang={lang} />;
}
