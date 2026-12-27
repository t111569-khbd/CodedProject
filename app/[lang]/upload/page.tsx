import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/PageHeading";
import { PdfImport } from "@/components/PdfImport";
import { t } from "@/lib/dictionary";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/upload">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).upload } : {};
}

export default async function UploadPage({ params }: PageProps<"/[lang]/upload">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  return (
    <>
      <PageHeading title={d.uploadTitle} text={d.uploadText} />
      <PdfImport lang={lang} />
    </>
  );
}
