"use client";
import { useEffect, useRef, useState } from "react";
import { askClaude } from "@/lib/ask-claude";
import { t } from "@/lib/dictionary";
import type { Draft, Words } from "@/lib/draft";
import { MAX_WISH, splitAnswer, type WriteProblem } from "@/lib/draft-request";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { Field } from "./Field";

/** Asks Claude to write the new document. Nothing is sent before the button is pressed. */
export function DraftAi({ lang, draft, busy, onStart, onWords, onEnd }: {
  lang: Lang; draft: Draft; busy: boolean; onStart: () => void; onWords: (words: Words) => void; onEnd: (words?: Words) => void;
}) {
  const d = t(lang);
  const [wish, setWish] = useState("");
  const [problem, setProblem] = useState<WriteProblem>();
  const running = useRef<AbortController>(null);
  const open = useRef(false);
  // Stop writing when the user leaves the page. The draft then keeps the words it had before.
  useEffect(() => {
    open.current = true;
    return () => { open.current = false; running.current?.abort(); };
  }, []);

  async function write() {
    const control = new AbortController();
    running.current = control;
    let words: Words | undefined;
    setProblem(undefined);
    onStart();
    const { kind, type, source } = draft;
    const found = await askClaude(lang, { kind, type, wish, source }, (answer) => { words = splitAnswer(answer); onWords(words); }, control.signal)
      .catch((): WriteProblem | undefined => (control.signal.aborted ? undefined : "failed"));
    if (!open.current) return;
    setProblem(found);
    onEnd(words);
  }

  return (
    <details className="draft-ai">
      <summary>{d.aiTitle}</summary>
      <div>
      <Field label={d.aiWish}>
        <textarea rows={3} dir="auto" maxLength={MAX_WISH} placeholder={d.aiExample[draft.kind]} value={wish} onChange={(e) => setWish(e.target.value)} />
      </Field>
      <p className="note note-warn">{d.aiNotice}</p>
      {problem && <p className="error" role="alert">{d.aiProblems[problem]}</p>}
      <div className="tools">
        {busy
          ? <Button look="line" onClick={() => running.current?.abort()}>{d.aiStop}</Button>
          : <Button disabled={!wish.trim()} onClick={write}>{d.aiWrite}</Button>}
        <span role="status" className="draft-status">{busy && d.aiWriting}</span>
      </div>
      </div>
    </details>
  );
}
