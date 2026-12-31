"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { downloadFile } from "@/lib/browser";
import { t } from "@/lib/dictionary";
import { addParagraph, changeKind, KINDS, startWords, toParagraphs, type Draft, type Words } from "@/lib/draft";
import { citation } from "@/lib/format";
import { ownDoc, removeDraft, saveDoc, saveDraft } from "@/lib/saved";
import { docPath, type Lang } from "@/lib/types";
import { toWord } from "@/lib/word";
import { Button } from "./Button";
import { ConfirmButton } from "./ConfirmButton";
import { CopyButton } from "./CopyButton";
import { DraftAi } from "./DraftAi";
import { DraftFields } from "./DraftFields";
import { DraftPaper } from "./DraftPaper";
import { DraftSource } from "./DraftSource";
import { Field } from "./Field";

/** Writes a new document beside the one that was read. Every change is kept in this browser. */
export function DraftEditor({ lang, owner, initial }: { lang: Lang; owner: string; initial: Draft }) {
  const d = t(lang);
  const router = useRouter();
  const [draft, setDraft] = useState(initial);
  const [before, setBefore] = useState<Words>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const box = useRef<HTMLTextAreaElement>(null);
  /** Where the next paragraph goes. The end of the text until the user puts the cursor somewhere. */
  const cursor = useRef<number>(null);
  const dir = draft.source.lang === "ar" ? "rtl" : "ltr";
  const lines = toParagraphs(draft.body);

  function change(part: Partial<Draft>) {
    const next = { ...draft, ...part };
    setDraft(next);
    setProblem(saveDraft(owner, next) ? undefined : d.saveFailed);
  }

  /** Replaces the words, and keeps the old ones for "undo". */
  function replace(words: Words) {
    setBefore({ title: draft.title, body: draft.body });
    cursor.current = null;
    change(words);
  }

  function add(paragraph: string) {
    const added = addParagraph(draft.body, cursor.current ?? draft.body.length, paragraph);
    setBefore({ title: draft.title, body: draft.body });
    cursor.current = added.at;
    change({ body: added.text });
    requestAnimationFrame(() => {
      if (!box.current) return;
      box.current.scrollTop = (added.at / added.text.length) * box.current.scrollHeight - box.current.clientHeight / 2;
    });
  }

  /** Words from Claude are saved once, when the writing ends. Nothing else can change before that. */
  function endWriting(words?: Words) {
    setBusy(false);
    if (words) change(words);
    else setBefore(undefined);
  }

  function saveToReference() {
    if (!draft.title.trim() || !lines.length || !/^\d{1,5}$/.test(draft.number) || !/^(19|20)\d{2}$/.test(draft.year)) return setProblem(d.draftMissing);
    const doc = ownDoc({ ...draft, lang: draft.source.lang, reference: "", memo: "" });
    if (saveDoc(owner, doc)) router.push(docPath(lang, doc));
    else setProblem(d.saveFailed);
  }

  async function word() {
    const name = draft.title.replace(/[\\/:*?"<>|\n]/g, " ").trim().slice(0, 80) || d.draftTitle;
    const top = draft.kind === "document" && draft.number && draft.year ? [citation(draft, draft.source.lang)] : [];
    try { downloadFile(`${name}.docx`, await toWord(draft.title, [...top, ...lines], draft.source.lang)); } catch { setProblem(d.wordFailed); }
  }

  return (
    <div className="draft">
      <div className="draft-new no-print">
        <fieldset className="field" disabled={busy}>
          <legend className="field-label">{d.draftKind}</legend>
          <div className="chips">
            {KINDS.map((kind) => (
              <label key={kind} className="chip chip-check">
                <input type="radio" name="kind" checked={draft.kind === kind} onChange={() => change(changeKind(draft, kind))} />{d.draftKinds[kind]}
              </label>
            ))}
          </div>
        </fieldset>
        <DraftAi lang={lang} draft={draft} busy={busy}
          onStart={() => { setBusy(true); setBefore({ title: draft.title, body: draft.body }); cursor.current = null; }}
          onWords={(words) => setDraft((now) => ({ ...now, ...words }))} onEnd={endWriting} />
        <fieldset className="draft-words" disabled={busy}>
          <legend className="visually-hidden">{d.draftTitle}</legend>
          <div className="tools">
            <Button look="line" onClick={() => replace(startWords(draft.kind, draft.source))}>{d.startAgain[draft.kind]}</Button>
            <Button look="line" onClick={() => replace({ title: "", body: "" })}>{d.startEmpty}</Button>
            {before && <Button look="quiet" onClick={() => { change(before); setBefore(undefined); }}>{d.undoWords}</Button>}
          </div>
          {draft.kind === "document" && <DraftFields lang={lang} draft={draft} onChange={change} />}
          <Field label={draft.kind === "letter" ? d.letterSubject : d.title}>
            <input dir={dir} value={draft.title} onChange={(e) => change({ title: e.target.value })} />
          </Field>
          <Field label={d.text}>
            <textarea ref={box} rows={18} dir={dir} value={draft.body} onChange={(e) => { cursor.current = e.target.selectionEnd; change({ body: e.target.value }); }}
              onSelect={(e) => { cursor.current = e.currentTarget.selectionEnd; }} />
          </Field>
        </fieldset>
        {problem && <p className="error" role="alert">{problem}</p>}
        <div className="tools">
          {draft.kind === "document" && <Button disabled={busy} onClick={saveToReference}>{d.save}</Button>}
          <CopyButton look="line" lang={lang} disabled={busy} getText={() => `${draft.title}\n\n${draft.body}`}>{d.copy}</CopyButton>
          <Button look="line" disabled={busy} onClick={word}>{d.toWord}</Button>
          <Button look="line" disabled={busy} onClick={() => window.print()}>{d.print}</Button>
          <ConfirmButton lang={lang} look="danger" label={d.deleteDraft} title={d.deleteDraft} text={d.deleteDraftText} confirm={d.deleteDraft}
            run={async () => { router.push(`/${lang}/upload`); removeDraft(owner, draft.id); return undefined; }} />
        </div>
        <p className="field-hint">{d.draftKept}</p>
      </div>
      <DraftSource lang={lang} source={draft.source} disabled={busy} onAdd={add} />
      <DraftPaper draft={draft} />
    </div>
  );
}
