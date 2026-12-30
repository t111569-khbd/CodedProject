import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocEditor } from "@/components/DocEditor";
import { t } from "@/lib/dictionary";
import { requireAdmin } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/manage/documents/new">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).addDocument } : {};
}

export default async function NewDocumentPage({ params }: PageProps<"/[lang]/manage/documents/new">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  await requireAdmin(lang);
  return <DocEditor lang={lang} />;
}
