import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManageDocs } from "@/components/ManageDocs";
import { ManageHeading } from "@/components/ManageHeading";
import { loadDocRows, loadDocs } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireAdmin } from "@/lib/session";
import { docKey, isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/manage/documents">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).managed.documents } : {};
}

export default async function ManagePage({ params }: PageProps<"/[lang]/manage/documents">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  await requireAdmin(lang);
  const [docs, rows] = await Promise.all([loadDocs(), loadDocRows()]);
  const ids = Object.fromEntries(rows.map((r) => [docKey({ type: r.type, id: `${r.number}-${r.year}` }), r.id]));
  return (
    <>
      <ManageHeading lang={lang} current="documents" />
      <ManageDocs lang={lang} docs={docs} ids={ids} />
    </>
  );
}
