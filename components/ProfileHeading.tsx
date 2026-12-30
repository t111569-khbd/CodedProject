import { t } from "@/lib/dictionary";
import type { Profile } from "@/lib/session";
import type { Lang } from "@/lib/types";
import { Avatar } from "./Avatar";
import { PicturePicker } from "./PicturePicker";

export function ProfileHeading({ lang, profile }: { lang: Lang; profile: Profile }) {
  return (
    <header className="page-heading profile-heading">
      <Avatar lang={lang} picture={profile.picture} />
      <div>
        <h1><bdi>{profile.name}</bdi></h1>
        <p>{t(lang).profileText}</p>
        {profile.status === "active" && <PicturePicker lang={lang} has={!!profile.picture} />}
      </div>
    </header>
  );
}
