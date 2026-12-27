"use client";
import { usePathname } from "next/navigation";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

/** Opens the same screen in the other language and remembers the choice. */
export function LangSwitch({ lang }: { lang: Lang }) {
  const path = usePathname();
  const other: Lang = lang === "ar" ? "en" : "ar";
  function change() {
    document.cookie = `lang=${other}; path=/; max-age=31536000; samesite=lax`;
    window.location.assign(path.replace(/^\/(ar|en)/, `/${other}`) + window.location.search);
  }
  return <Button look="line" className="lang-switch" lang={other} onClick={change}>{t(lang).switchTo}</Button>;
}
