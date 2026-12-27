import Link from "next/link";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

export function SearchHero({ lang }: { lang: Lang }) {
  const d = t(lang);
  return (
    <section className="hero">
      <h1>{d.homeTitle}</h1>
      <p>{d.homeText}</p>
      <form action={`/${lang}/search`} role="search" className="hero-form">
        <input type="search" name="q" aria-label={d.searchLabel} placeholder={d.placeholder} required />
        <Button type="submit">{d.searchButton}</Button>
      </form>
      <p className="hero-tries">
        <span>{d.tryWords}</span>
        {d.examples.map((word) => (
          <Link key={word} href={`/${lang}/search?q=${encodeURIComponent(word)}`}>{word}</Link>
        ))}
      </p>
    </section>
  );
}
