import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JobList } from "@/components/JobList";
import { PageHeading } from "@/components/PageHeading";
import { loadDocs, loadLists } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireProfile } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).jobs } : {};
}

export default async function JobsPage({ params }: PageProps<"/[lang]/jobs">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  await requireProfile(lang);
  const d = t(lang);
  const [docs, { jobs }] = await Promise.all([loadDocs(), loadLists()]);
  return (
    <>
      <PageHeading title={d.jobsTitle} text={d.jobsText} />
      <p className="note">{d.jobsSample}</p>
      <JobList lang={lang} jobs={jobs} used={docs.flatMap((x) => x.jobs)} />
    </>
  );
}
