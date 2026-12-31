"use client";
import { useState } from "react";
import { t } from "@/lib/dictionary";
import type { Entry } from "@/lib/library";
import type { Profile } from "@/lib/session";
import type { Lang } from "@/lib/types";
import { Button, ButtonLink } from "./Button";
import { DeleteAccount } from "./DeleteAccount";
import { ProfileFacts } from "./ProfileFacts";
import { ProfileForm } from "./ProfileForm";
import { SignOutButton } from "./SignOutButton";

export function ProfileCard({ lang, profile, departments }: { lang: Lang; profile: Profile; departments: Entry[] }) {
  const d = t(lang);
  const active = profile.status === "active";
  const admin = active && profile.role === "admin";
  const [mode, setMode] = useState<"view" | "edit" | "saved">("view");
  if (mode === "edit") {
    return (
      <section className="profile">
        <h2>{d.editDetails}</h2>
        <ProfileForm lang={lang} profile={profile} departments={departments} onSaved={() => setMode("saved")} onCancel={() => setMode("view")} />
      </section>
    );
  }
  return (
    <section className="profile">
      {mode === "saved" && <p className="note" role="status">{d.changesSaved}</p>}
      <ProfileFacts lang={lang} profile={profile} />
      <div className="tools">
        {admin && <ButtonLink href={`/${lang}/manage`}>{d.openManage}</ButtonLink>}
        <ButtonLink look="line" href={`/${lang}/files`}>{d.myFiles}</ButtonLink>
        {active && <Button look={admin ? "line" : "solid"} onClick={() => setMode("edit")}>{d.editDetails}</Button>}
        <SignOutButton lang={lang} />
        {active && <DeleteAccount lang={lang} id={profile.id} />}
      </div>
    </section>
  );
}
