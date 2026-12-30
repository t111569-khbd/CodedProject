"use client";
import { useActionState } from "react";
import type { FormState } from "@/lib/account";
import { saveProfile } from "@/lib/actions";
import { t } from "@/lib/dictionary";
import type { Entry } from "@/lib/library";
import type { Profile } from "@/lib/session";
import type { Lang } from "@/lib/types";
import { DepartmentField, NameField, PhoneField } from "./AccountFields";
import { Button } from "./Button";
import { ServerForm } from "./ServerForm";

export function ProfileForm({ lang, profile, departments, onSaved, onCancel }: {
  lang: Lang; profile: Profile; departments: Entry[]; onSaved: () => void; onCancel: () => void;
}) {
  const d = t(lang);
  const [state, send, pending] = useActionState(async (old: FormState, data: FormData) => {
    const result = await saveProfile(old, data);
    if (result.done) onSaved();
    return result;
  }, {});
  return (
    <ServerForm lang={lang} state={state} problem={state.problem && t(lang).accountProblems[state.problem]} send={send} pending={pending} submit={d.saveChanges}
      extra={<Button look="line" disabled={pending} onClick={onCancel}>{d.cancel}</Button>}>
      <NameField lang={lang} state={state} value={profile.name} />
      <DepartmentField lang={lang} state={state} value={profile.department.id} departments={departments} />
      <PhoneField lang={lang} state={state} value={profile.phone} />
      <p className="field-hint">{d.emailFixed}</p>
    </ServerForm>
  );
}
