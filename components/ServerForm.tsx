"use client";
import { startTransition, useEffect, useRef, type ReactNode } from "react";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

/** A form that sends to the server, keeps what was typed, and moves to the first field that needs fixing. */
export function ServerForm({ lang, state, problem, send, pending, submit, children, extra }: {
  lang: Lang; state: { fields?: object }; problem?: string; send: (data: FormData) => void; pending: boolean; submit: string; children: ReactNode; extra?: ReactNode;
}) {
  const d = t(lang);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.fields) form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [state]);
  return (
    <form ref={form} className="account-form" action={send} noValidate onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      if (!pending) startTransition(() => send(data));
    }}>
      <input type="hidden" name="lang" value={lang} />
      {children}
      {problem && <p className="error" role="alert">{problem}</p>}
      <div className="tools">
        <Button type="submit" disabled={pending}>{pending ? d.sending : submit}</Button>
        {extra}
      </div>
    </form>
  );
}
