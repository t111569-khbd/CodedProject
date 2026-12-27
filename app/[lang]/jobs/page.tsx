import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobList } from "@/components/JobList";
import { PageHeading } from "@/components/PageHeading";
import { t } from "@/lib/dictionary";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).jobs } : {};
}

export default async function JobsPage({ params }: PageProps<"/[lang]/jobs">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  return (
    <>
      <PageHeading title={d.jobsTitle} text={d.jobsText} />
      <p className="note">{d.jobsSample}</p>
      <JobList lang={lang} />
    </>
  );
}
