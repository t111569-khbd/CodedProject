import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocBrowser } from "@/components/DocBrowser";
import { PageHeading } from "@/components/PageHeading";
import { t } from "@/lib/dictionary";
import { parseQuery } from "@/lib/search";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/search">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).search } : {};
}

export default async function SearchPage({ params, searchParams }: PageProps<"/[lang]/search">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const query = parseQuery(await searchParams);
  const d = t(lang);
  return (
    <>
      <PageHeading title={d.homeTitle} text={d.homeText} />
      <DocBrowser key={JSON.stringify(query)} lang={lang} initial={query} />
    </>
  );
}
