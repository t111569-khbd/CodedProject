"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { LangSwitch } from "./LangSwitch";

export function SiteHeader({ lang }: { lang: Lang }) {
  const d = t(lang);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links: [string, string][] = [
    ["decisions", d.sections.decisions], ["laws", d.sections.laws], ["circulars", d.sections.circulars],
    ["search", d.search], ["jobs", d.jobs], ["upload", d.upload],
  ];
  return (
    <header className="site-header">
      <p className="sample-bar">{d.sample}</p>
      <div className="wrap header-row">
        <Link href={`/${lang}`} className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          {d.siteName}
        </Link>
        <Button look="line" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{d.menu}</Button>
        <nav id="site-nav" className={open ? "nav nav-open" : "nav"} aria-label={d.menu}>
          {links.map(([slug, label]) => {
            const href = `/${lang}/${slug}`;
            const current = path === href || path.startsWith(`${href}/`);
            return (
              <Link key={slug} href={href} aria-current={current ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>
            );
          })}
        </nav>
        <LangSwitch lang={lang} />
      </div>
    </header>
  );
}
