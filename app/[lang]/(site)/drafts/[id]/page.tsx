import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/PageHeading";
import { SavedDraft } from "@/components/SavedDraft";
import { t } from "@/lib/dictionary";
import { requireProfile } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/drafts/[id]">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).draftTitle } : {};
}

/** Drafts live in the browser, so the server only makes the frame around them. */
export default async function DraftPage({ params }: PageProps<"/[lang]/drafts/[id]">) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  await requireProfile(lang);
  const d = t(lang);
  return (
    <>
      <div className="no-print"><PageHeading title={d.draftTitle} text={d.draftText} /></div>
      <SavedDraft id={id} lang={lang} />
    </>
  );
}
