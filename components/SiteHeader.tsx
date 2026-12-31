"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { LangSwitch } from "./LangSwitch";
import { MenuButton } from "./MenuButton";
import { SignOutButton } from "./SignOutButton";
import { UserLink } from "./UserLink";

/** `menu` is off on the sign-in pages, where no other page can be opened yet. */
export function SiteHeader({ lang, menu = true, userName, picture = null, admin }: { lang: Lang; menu?: boolean; userName?: string; picture?: string | null; admin?: boolean }) {
  const d = t(lang);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links: [string, string][] = [
    ["decisions", d.sections.decisions], ["laws", d.sections.laws], ["circulars", d.sections.circulars],
    ["search", d.search], ["jobs", d.jobs], ["upload", d.upload],
    ...(admin ? [["manage", d.manage] as [string, string]] : []),
  ];
  return (
    <header className="site-header">
      <p className="sample-bar">{d.sample}</p>
      <div className="wrap header-row">
        {menu && <MenuButton label={d.menu} open={open} controls="site-nav" onClick={() => setOpen(!open)} />}
        <Link href={`/${lang}`} className="brand" onClick={() => setOpen(false)}>
          {!menu && <BrandMark />}
          <span className="brand-name">{d.siteName}</span>
        </Link>
        {menu && <nav id="site-nav" className={open ? "nav nav-open" : "nav"} aria-label={d.menu}>
          {links.map(([slug, label]) => {
            const href = `/${lang}/${slug}`;
            const current = path === href || path.startsWith(`${href}/`);
            return (
              <Link key={slug} href={href} aria-current={current ? "page" : undefined} onClick={() => setOpen(false)}>{label}{current && <span className="nav-mark" />}</Link>
            );
          })}
        </nav>}
        {userName && <div className="user-area">
          <UserLink lang={lang} name={userName} picture={picture} current={path === `/${lang}/profile`} onClick={() => setOpen(false)} />
          <SignOutButton lang={lang} />
        </div>}
        <LangSwitch lang={lang} />
      </div>
    </header>
  );
}
