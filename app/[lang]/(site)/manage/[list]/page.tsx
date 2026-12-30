import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManageHeading } from "@/components/ManageHeading";
import { ManageList } from "@/components/ManageList";
import { loadDocRows, loadListRows, loadUsers } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { isListName, type ListName } from "@/lib/list-form";
import { requireAdmin } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/manage/[list]">): Promise<Metadata> {
  const { lang, list } = await params;
  return isLang(lang) && isListName(list) ? { title: t(lang).managed[list] } : {};
}

/** The ids in use, repeated once for each document or user. */
async function loadUsed(list: ListName): Promise<string[]> {
  if (list === "departments") return (await loadUsers()).map((x) => x.department.id);
  const rows = await loadDocRows();
  return list === "topics" ? rows.flatMap((x) => x.topic_id ?? []) : rows.flatMap((x) => x.job_ids ?? []);
}

export default async function ManageListPage({ params }: PageProps<"/[lang]/manage/[list]">) {
  const { lang, list } = await params;
  if (!isLang(lang) || !isListName(list)) notFound();
  await requireAdmin(lang);
  const [rows, used] = await Promise.all([loadListRows(list), loadUsed(list)]);
  return (
    <>
      <ManageHeading lang={lang} current={list} />
      <ManageList key={list} lang={lang} list={list} rows={rows} used={used} />
    </>
  );
}
