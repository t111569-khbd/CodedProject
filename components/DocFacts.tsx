import Link from "next/link";
import { jobById } from "@/data/lists";
import { t } from "@/lib/dictionary";
import { formatDate, topicName } from "@/lib/format";
import type { Doc, Lang } from "@/lib/types";
import { HijriDate } from "./HijriDate";

export function DocFacts({ doc, lang }: { doc: Doc; lang: Lang }) {
  const d = t(lang);
  return (
    <dl className="facts">
      <div><dt>{d.reference}</dt><dd><bdi>{doc.reference || "—"}</bdi></dd></div>
      <div><dt>{d.date}</dt><dd>{formatDate(doc.date, lang)}<HijriDate iso={doc.date} lang={lang} /></dd></div>
      <div><dt>{d.topic}</dt><dd>{topicName(doc, lang) || "—"}</dd></div>
      <div>
        <dt>{d.job}</dt>
        <dd className="chips">
          {doc.jobs.length === 0 && d.noJobs}
          {doc.jobs.map((id) => {
            const job = jobById(id);
            return job && <Link key={id} className="chip" href={`/${lang}/search?job=${id}`}>{job[lang]}</Link>;
          })}
        </dd>
      </div>
    </dl>
  );
}
