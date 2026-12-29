import Link from "next/link";
import { t } from "@/lib/dictionary";
import { formatDate, topicName } from "@/lib/format";
import { byId } from "@/lib/library";
import type { Doc, Lang } from "@/lib/types";
import { HijriDate } from "./HijriDate";
import { useLists } from "./ListsProvider";

export function DocFacts({ doc, lang }: { doc: Doc; lang: Lang }) {
  const d = t(lang);
  const lists = useLists();
  return (
    <dl className="facts">
      <div><dt>{d.reference}</dt><dd><bdi>{doc.reference || "—"}</bdi></dd></div>
      <div><dt>{d.date}</dt><dd>{formatDate(doc.date, lang)}<HijriDate iso={doc.date} lang={lang} /></dd></div>
      <div><dt>{d.topic}</dt><dd>{topicName(doc, lang, lists) || "—"}</dd></div>
      {!doc.savedLang && <div><dt>{d.status}</dt><dd>{doc.cancelled ? d.cancelled : d.inForce}</dd></div>}
      <div>
        <dt>{d.job}</dt>
        <dd className="chips">
          {doc.jobs.length === 0 && d.noJobs}
          {doc.jobs.map((id) => {
            const job = byId(lists.jobs, id);
            return job && <Link key={id} className="chip" href={`/${lang}/search?job=${id}`}>{job[lang]}</Link>;
          })}
        </dd>
      </div>
    </dl>
  );
}
