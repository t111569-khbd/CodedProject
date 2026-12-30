import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocReader } from "@/components/DocReader";
import { FileList } from "@/components/FileList";
import { SavedDocument } from "@/components/SavedDocument";
import { loadDocRows, loadDocs, loadDocumentFiles } from "@/lib/db";
import { citation } from "@/lib/format";
import { requireProfile } from "@/lib/session";
import { docKey, isLang, isSection, TYPE_OF } from "@/lib/types";

type Props = PageProps<"/[lang]/[section]/[id]">;

const findDoc = async (section: string, id: string) =>
  isSection(section) ? (await loadDocs()).find((d) => d.type === TYPE_OF[section] && d.id === id) : undefined;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, section, id } = await params;
  if (id.startsWith("my-")) return {};
  const doc = await findDoc(section, id);
  return isLang(lang) && doc ? { title: `${citation(doc, lang)}: ${doc.title[lang]}` } : {};
}

export default async function DocumentPage({ params }: Props) {
  const { lang, section, id } = await params;
  if (!isLang(lang) || !isSection(section)) notFound();
  await requireProfile(lang);
  // Documents added by the user live in the browser, so the server cannot look them up.
  if (id.startsWith("my-")) return <SavedDocument id={id} lang={lang} />;
  const doc = await findDoc(section, id);
  if (!doc) notFound();
  const related = (await loadDocs()).filter((d) => doc.related.includes(docKey(d)));
  const row = (await loadDocRows()).find((x) => x.type === doc.type && `${x.number}-${x.year}` === id);
  const files = row ? await loadDocumentFiles(row.id) : [];
  return <DocReader doc={doc} related={related} lang={lang} files={files.length > 0 && <FileList lang={lang} kind="document" files={files} canDelete={false} />} />;
}
