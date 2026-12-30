"use client";
import { useId, useRef, useState } from "react";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { Tooltip } from "./Tooltip";

/** A button that asks first. `run` returns a message when it fails, and the message stays in the question. `hint` adds a tooltip. */
export function ConfirmButton({ lang, label, title, text, confirm, look = "line", hint, run }: {
  lang: Lang; label: string; title: string; text: string; confirm: string; look?: "line" | "danger"; hint?: string; run: () => Promise<string | undefined>;
}) {
  const d = t(lang);
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function send() {
    setSending(true);
    setProblem(undefined);
    const found = await run().catch(() => d.accountProblems.failed);
    setSending(false);
    if (found) setProblem(found);
    else dialog.current?.close();
  }
  const tip = `${id}-tip`;
  const button = <Button look={look} aria-describedby={hint && tip} onClick={() => { setProblem(undefined); dialog.current?.showModal(); }}>{label}</Button>;
  return (
    <>
      {hint ? <Tooltip id={tip} text={hint}>{button}</Tooltip> : button}
      <dialog ref={dialog} className="dialog" aria-labelledby={id} onCancel={(e) => { if (sending) e.preventDefault(); }}>
        <h2 id={id}>{title}</h2>
        <p>{text}</p>
        {problem && <p className="error" role="alert">{problem}</p>}
        <div className="tools">
          <Button look="line" disabled={sending} onClick={() => dialog.current?.close()}>{d.cancel}</Button>
          <Button look={look === "danger" ? "danger" : "solid"} disabled={sending} onClick={send}>{sending ? d.sending : confirm}</Button>
        </div>
      </dialog>
    </>
  );
}
