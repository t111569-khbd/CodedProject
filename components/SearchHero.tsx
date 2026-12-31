import Form from "next/form";
import Link from "next/link";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { Morph } from "./Morph";

export function SearchHero({ lang }: { lang: Lang }) {
  const d = t(lang);
  return (
    <section className="hero">
      <Morph name="page-title"><h1>{d.homeTitle}</h1></Morph>
      <p>{d.homeText}</p>
      <Form action={`/${lang}/search`} role="search" className="hero-form">
        <Morph name="search-box"><input type="search" name="q" aria-label={d.searchLabel} placeholder={d.placeholder} required /></Morph>
        <Button type="submit">{d.searchButton}</Button>
      </Form>
      <p className="hero-tries">
        <span>{d.tryWords}</span>
        {d.examples.map((word) => (
          <Link key={word} href={`/${lang}/search?q=${encodeURIComponent(word)}`}>{word}</Link>
        ))}
      </p>
    </section>
  );
}
