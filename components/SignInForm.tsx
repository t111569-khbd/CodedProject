"use client";
import { useActionState } from "react";
import { signIn } from "@/lib/actions";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { EmailField, PasswordField } from "./AccountFields";
import { ServerForm } from "./ServerForm";

/** `suspended` is for someone whose account was closed while they were signed in. */
export function SignInForm({ lang, next, suspended }: { lang: Lang; next: string; suspended: boolean }) {
  const [state, send, pending] = useActionState(signIn, suspended ? { problem: "suspended" } : {});
  return (
    <ServerForm lang={lang} state={state} problem={state.problem && t(lang).accountProblems[state.problem]} send={send} pending={pending} submit={t(lang).signIn}>
      <input type="hidden" name="next" value={next} />
      <EmailField lang={lang} state={state} />
      <PasswordField lang={lang} state={state} />
    </ServerForm>
  );
}
