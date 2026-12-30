import Link from "next/link";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Avatar } from "./Avatar";

/** The picture and name of the signed-in user, shown on every page. Opens the profile. */
export function UserLink({ lang, name, picture, current, onClick }: { lang: Lang; name: string; picture: string | null; current: boolean; onClick: () => void }) {
  return (
    <Link href={`/${lang}/profile`} className="user-link" title={name} aria-current={current ? "page" : undefined} onClick={onClick}>
      <Avatar lang={lang} picture={picture} />
      <span className="visually-hidden">{t(lang).profile}: </span>
      <bdi className="user-name">{name}</bdi>
    </Link>
  );
}
