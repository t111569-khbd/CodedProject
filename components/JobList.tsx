"use client";
import Link from "next/link";
import { t } from "@/lib/dictionary";
import type { Entry } from "@/lib/library";
import { useSavedDocs } from "@/lib/saved";
import type { Lang } from "@/lib/types";
import { useAccountId } from "./AccountProvider";

/** `used` holds the job ids of every stored document, repeated once for each document. */
export function JobList({ lang, jobs, used }: { lang: Lang; jobs: Entry[]; used: string[] }) {
  const all = [...useSavedDocs(useAccountId()).flatMap((x) => x.jobs), ...used];
  return (
    <ul className="jobs">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link href={`/${lang}/search?job=${job.id}`}>
            <strong>{job[lang]}</strong>
            <span>{t(lang).docsCount(all.filter((id) => id === job.id).length)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
