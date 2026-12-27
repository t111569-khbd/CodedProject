"use client";
import Link from "next/link";
import { DOCUMENTS } from "@/data/documents";
import { JOBS } from "@/data/lists";
import { t } from "@/lib/dictionary";
import { useSavedDocs } from "@/lib/saved";
import type { Lang } from "@/lib/types";

export function JobList({ lang }: { lang: Lang }) {
  const docs = [...useSavedDocs(), ...DOCUMENTS];
  return (
    <ul className="jobs">
      {JOBS.map((job) => (
        <li key={job.id}>
          <Link href={`/${lang}/search?job=${job.id}`}>
            <strong>{job[lang]}</strong>
            <span>{t(lang).docsCount(docs.filter((x) => x.jobs.includes(job.id)).length)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
