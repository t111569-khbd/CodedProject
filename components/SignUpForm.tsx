"use client";
import { useActionState } from "react";
import { signUp } from "@/lib/actions";
import { t } from "@/lib/dictionary";
import type { Entry } from "@/lib/library";
import type { Lang } from "@/lib/types";
import { DepartmentField, EmailField, NameField, PasswordField, PhoneField } from "./AccountFields";
import { ServerForm } from "./ServerForm";

export function SignUpForm({ lang, next, departments }: { lang: Lang; next: string; departments: Entry[] }) {
  const [state, send, pending] = useActionState(signUp, {});
  return (
    <ServerForm lang={lang} state={state} problem={state.problem && t(lang).accountProblems[state.problem]} send={send} pending={pending} submit={t(lang).signUp}>
      <input type="hidden" name="next" value={next} />
      <NameField lang={lang} state={state} />
      <EmailField lang={lang} state={state} />
      <PasswordField lang={lang} state={state} isNew />
      <DepartmentField lang={lang} state={state} departments={departments} />
      <PhoneField lang={lang} state={state} />
    </ServerForm>
  );
}
