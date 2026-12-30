"use client";
import { useId, useState } from "react";
import { t } from "@/lib/dictionary";
import { removePicture, savePicture } from "@/lib/file-actions";
import { checkPicture, PICTURE_ACCEPT, type FileProblem } from "@/lib/files";
import { toSquare } from "@/lib/picture";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

/** Changes the user's own picture, or goes back to the smile face. */
export function PicturePicker({ lang, has }: { lang: Lang; has: boolean }) {
  const d = t(lang);
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<FileProblem>();

  async function run(work: () => Promise<{ problem?: FileProblem }>) {
    setBusy(true);
    setProblem(undefined);
    setProblem((await work().catch(() => ({ problem: "failed" as const }))).problem);
    setBusy(false);
  }
  async function send(file: File): Promise<{ problem?: FileProblem }> {
    const found = checkPicture(file);
    if (found) return { problem: found };
    const small = await toSquare(file).catch(() => null);
    if (!small) return { problem: "content" };
    const data = new FormData();
    data.set("file", small);
    return savePicture(data);
  }
  return (
    <div className="picture-picker">
      <div className="tools">
        <input id={id} type="file" accept={PICTURE_ACCEPT} disabled={busy} className="visually-hidden"
          onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void run(() => send(file)); }} />
        <label htmlFor={id} className="btn btn-line" aria-busy={busy}>{busy ? d.sending : has ? d.changePicture : d.addPicture}</label>
        {has && <Button look="quiet" disabled={busy} onClick={() => run(removePicture)}>{d.removePicture}</Button>}
      </div>
      {problem && <p className="error" role="alert">{problem === "type" ? d.pictureTypes : d.fileProblems[problem]}</p>}
    </div>
  );
}
