import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocEditor } from "@/components/DocEditor";
import { loadDocRows } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireAdmin } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/manage/documents/[id]">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).editDocument } : {};
}

export default async function EditDocumentPage({ params }: PageProps<"/[lang]/manage/documents/[id]">) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  await requireAdmin(lang);
  const row = (await loadDocRows()).find((x) => String(x.id) === id);
  if (!row) notFound();
  return <DocEditor lang={lang} row={row} />;
}
