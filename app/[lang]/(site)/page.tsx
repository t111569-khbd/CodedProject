import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { DocRow } from "@/components/DocRow";
import { SearchHero } from "@/components/SearchHero";
import { SectionDoor } from "@/components/SectionDoor";
import { loadDocs } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireProfile } from "@/lib/session";
import { docKey, isLang, TYPES } from "@/lib/types";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  await requireProfile(lang);
  const d = t(lang);
  const docs = await loadDocs();
  const latest = [...docs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return (
    <>
      <SearchHero lang={lang} />
      <div className="doors">
        {TYPES.map((type) => (
          <SectionDoor key={type} lang={lang} type={type} count={docs.filter((x) => x.type === type).length} />
        ))}
      </div>
      <section className="block">
        <div className="block-head">
          <h2>{d.latest}</h2>
          <Link href={`/${lang}/search`}>{d.seeAll}</Link>
        </div>
        <ul className="rows">{latest.map((doc) => <DocRow key={docKey(doc)} doc={doc} lang={lang} />)}</ul>
      </section>
      <section className="promo">
        <div>
          <h2>{d.uploadPromo}</h2>
          <p>{d.uploadPromoText}</p>
        </div>
        <ButtonLink href={`/${lang}/upload`}>{d.upload}</ButtonLink>
      </section>
    </>
  );
}
