import type { Bar, summarize } from "@/lib/dashboard";
import { t } from "@/lib/dictionary";
import { citation } from "@/lib/format";
import { byId, type DocRow, type Entry, type Lists } from "@/lib/library";
import { SECTION_OF, type DocType, type Lang } from "@/lib/types";
import { BarList } from "./BarList";
import { NeedsAttention } from "./NeedsAttention";
import { YearColumns } from "./YearColumns";

export function Dashboard({ lang, summary, rows, lists, departments }: {
  lang: Lang; summary: ReturnType<typeof summarize>; rows: DocRow[]; lists: Lists; departments: Entry[];
}) {
  const d = t(lang);
  const named = (bars: Bar[], entries: Entry[], filter?: "topic" | "job") => bars.map((x) => ({
    ...x, name: byId(entries, x.id)![lang], href: filter && `/${lang}/search?${filter}=${x.id}`,
  }));
  const docs = new Map(rows.map((x) => [x.id, { id: x.id, name: `${citation({ ...x, year: String(x.year) }, lang)}: ${(lang === "en" && x.title_en) || x.title_ar}` }]));
  return (
    <>
      <NeedsAttention lang={lang} groups={summary.needs.map(({ need, ids }) => ({ need, docs: ids.map((id) => docs.get(id)!) }))} />
      <section className="block">
        <h2>{d.dashboard.title}</h2>
        <div className="charts">
          <YearColumns title={d.dashboard.byYear} empty={d.dashboard.noData}
            items={summary.years.map((x) => ({ ...x, name: x.id, href: `/${lang}/search?year=${x.id}` }))} />
          <BarList title={d.dashboard.byType} empty={d.dashboard.noData}
            items={summary.types.map((x) => ({ ...x, name: d.sections[SECTION_OF[x.id as DocType]], href: `/${lang}/${SECTION_OF[x.id as DocType]}` }))} />
          <BarList title={d.dashboard.byDepartment} empty={d.dashboard.noData} items={named(summary.departments, departments)} />
          <BarList title={d.dashboard.topTopics} empty={d.dashboard.noData} items={named(summary.topics, lists.topics, "topic")} />
          <BarList title={d.dashboard.topJobs} empty={d.dashboard.noData} items={named(summary.jobs, lists.jobs, "job")} />
        </div>
      </section>
    </>
  );
}
