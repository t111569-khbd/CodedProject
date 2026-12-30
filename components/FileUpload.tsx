"use client";
import { useId, useState } from "react";
import { t } from "@/lib/dictionary";
import { addFile } from "@/lib/file-actions";
import { ACCEPT, checkFile, type FileProblem } from "@/lib/files";
import type { Lang } from "@/lib/types";

/** Uploads files one after another, to a document or to the user's own files when `documentId` is null. */
export function FileUpload({ lang, documentId }: { lang: Lang; documentId: number | null }) {
  const d = t(lang);
  const id = useId();
  const [over, setOver] = useState(false);
  const [sending, setSending] = useState<string>();
  const [added, setAdded] = useState(0);
  const [refused, setRefused] = useState<{ name: string; problem: FileProblem }[]>([]);

  async function send(files: File[]) {
    if (!files.length || sending) return;
    setAdded(0);
    setRefused([]);
    for (const file of files) {
      setSending(file.name);
      let problem = checkFile(file);
      if (!problem) {
        const data = new FormData();
        data.set("file", file);
        problem = (await addFile(documentId, data).catch(() => ({ problem: "failed" as const }))).problem;
      }
      if (problem) { const found = problem; setRefused((old) => [...old, { name: file.name, problem: found }]); }
      else setAdded((n) => n + 1);
    }
    setSending(undefined);
  }
  return (
    <div className="file-upload">
      <div className={over ? "drop drop-over" : "drop"} aria-busy={!!sending}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void send([...e.dataTransfer.files]); }}>
        <input id={id} type="file" multiple accept={ACCEPT} disabled={!!sending} className="visually-hidden"
          onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; void send(files); }} />
        <label htmlFor={id} className="btn btn-solid">{d.chooseFiles}</label>
        <p>{d.fileRules}</p>
        <p className="field-hint">{d.madeUpFiles}</p>
      </div>
      <p className="file-status" role="status">{sending ? <>{d.uploading} <bdi>{sending}</bdi></> : added > 0 && d.filesAdded(added)}</p>
      {refused.length > 0 && (
        <ul className="error file-refused" role="alert">
          {refused.map((x, i) => <li key={i}><bdi>{x.name}</bdi>: {d.fileProblems[x.problem]}</li>)}
        </ul>
      )}
    </div>
  );
}
