import { t } from "@/lib/dictionary";
import type { Profile } from "@/lib/session";
import type { Lang } from "@/lib/types";

export function ProfileFacts({ lang, profile }: { lang: Lang; profile: Profile }) {
  const d = t(lang);
  return (
    <dl className="facts">
      <div><dt>{d.email}</dt><dd><bdi dir="ltr">{profile.email}</bdi></dd></div>
      <div><dt>{d.department}</dt><dd>{profile.department[lang]}</dd></div>
      <div><dt>{d.phone}</dt><dd><bdi dir="ltr">{profile.phone}</bdi></dd></div>
      <div><dt>{d.role}</dt><dd>{d.roles[profile.role]}</dd></div>
      <div>
        <dt>{d.password}</dt>
        <dd><span aria-hidden="true">••••••••</span><span className="field-hint profile-hint">{d.passwordHidden}</span></dd>
      </div>
    </dl>
  );
}
