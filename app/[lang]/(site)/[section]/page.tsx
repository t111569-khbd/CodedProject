import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocBrowser } from "@/components/DocBrowser";
import { PageHeading } from "@/components/PageHeading";
import { loadDocs, loadLists } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { parseQuery } from "@/lib/search";
import { requireProfile } from "@/lib/session";
import { isLang, isSection, TYPE_OF } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/[section]">): Promise<Metadata> {
  const { lang, section } = await params;
  return isLang(lang) && isSection(section) ? { title: t(lang).sections[section] } : {};
}

export default async function SectionPage({ params, searchParams }: PageProps<"/[lang]/[section]">) {
  const { lang, section } = await params;
  if (!isLang(lang) || !isSection(section)) notFound();
  await requireProfile(lang);
  const [docs, lists] = await Promise.all([loadDocs(), loadLists()]);
  const type = TYPE_OF[section];
  const query = { ...parseQuery(await searchParams, lists), type };
  const d = t(lang);
  return (
    <>
      <PageHeading title={d.sections[section]} text={d.sectionIntro[section]} type={type} />
      <DocBrowser docs={docs} key={section + JSON.stringify(query)} lang={lang} initial={query} fixedType={type} />
    </>
  );
}
