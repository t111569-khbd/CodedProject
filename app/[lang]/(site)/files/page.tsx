import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FileList } from "@/components/FileList";
import { FileUpload } from "@/components/FileUpload";
import { PageHeading } from "@/components/PageHeading";
import { loadMyFiles } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireProfile } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/files">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).myFiles } : {};
}

export default async function FilesPage({ params }: PageProps<"/[lang]/files">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const active = (await requireProfile(lang)).status === "active";
  const files = await loadMyFiles();
  return (
    <>
      <PageHeading title={t(lang).myFiles} text={t(lang).myFilesText} />
      {active && <FileUpload lang={lang} documentId={null} />}
      <FileList lang={lang} kind="mine" files={files} canDelete={active} />
    </>
  );
}
