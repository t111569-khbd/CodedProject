import Link from "next/link";
import { t } from "@/lib/dictionary";
import { SECTION_OF, type DocType, type Lang } from "@/lib/types";
import { Morph } from "./Morph";

export function SectionDoor({ lang, type, count }: { lang: Lang; type: DocType; count: number }) {
  const d = t(lang);
  const section = SECTION_OF[type];
  return (
    <Morph name={`section-${type}`}>
      <Link href={`/${lang}/${section}`} className="door" data-type={type}>
        <span className="door-title">{d.sections[section]}</span>
        <span className="door-text">{d.sectionIntro[section]}</span>
        <span className="door-count">{d.docsCount(count)}</span>
      </Link>
    </Morph>
  );
}
