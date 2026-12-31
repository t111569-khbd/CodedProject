"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/dictionary";
import { extractFields, type Extracted } from "@/lib/extract";
import { PdfError, readPdf, type PdfProblem, type Progress, type ScanPage } from "@/lib/pdf";
import { newDraft } from "@/lib/draft";
import { ownDoc, saveDoc, saveDraft } from "@/lib/saved";
import { docPath, type Lang } from "@/lib/types";
import { useAccountId } from "./AccountProvider";
import { DraftList } from "./DraftList";
import { ExtractedForm } from "./ExtractedForm";
import { useLists } from "./ListsProvider";
import { PdfDrop } from "./PdfDrop";
import { ReadingProgress } from "./ReadingProgress";

type State =
  | { step: "choose"; problem?: PdfProblem }
  | { step: "reading"; progress: Progress }
  | { step: "review"; found: Extracted; scans: ScanPage[]; failed: boolean };

const release = (scans: ScanPage[]) => { for (const s of scans) URL.revokeObjectURL(s.image); };

export function PdfImport({ lang }: { lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const lists = useLists();
  const owner = useAccountId();
  const [state, setState] = useState<State>({ step: "choose" });
  const running = useRef<AbortController>(null);
  // Stop reading when the user leaves the page.
  useEffect(() => () => running.current?.abort(), []);

  // Free the page pictures once they are no longer shown.
  const shown = state.step === "review" ? state.scans : undefined;
  useEffect(() => () => { if (shown) release(shown); }, [shown]);

  async function read(getFile: () => File | Promise<File>) {
    const control = new AbortController();
    running.current = control;
    setState({ step: "reading", progress: { page: 0, total: 0 } });
    try {
      const { text, scans } = await readPdf(await getFile(), (progress) => setState({ step: "reading", progress }), control.signal);
      if (control.signal.aborted) return release(scans);
      setState({ step: "review", found: extractFields(text, lists), scans, failed: false });
    } catch (error) {
      if (control.signal.aborted) return;
      setState({ step: "choose", problem: error instanceof PdfError ? error.problem : "broken" });
    }
  }

  async function sample() {
    const response = await fetch(`/samples/sample-${lang}.pdf`);
    if (!response.ok) throw new PdfError("broken");
    return new File([await response.blob()], `sample-${lang}.pdf`);
  }

  function save(v: Extracted, scans: ScanPage[]) {
    const doc = ownDoc(v);
    if (saveDoc(owner, doc)) router.push(docPath(lang, doc));
    else setState({ step: "review", found: v, scans, failed: true });
  }

  function draft(v: Extracted, scans: ScanPage[]) {
    const made = newDraft(v, Date.now());
    if (saveDraft(owner, made)) router.push(`/${lang}/drafts/${made.id}`);
    else setState({ step: "review", found: v, scans, failed: true });
  }

  if (state.step === "review") {
    const { found, scans, failed } = state;
    return <ExtractedForm lang={lang} found={found} scans={scans} failed={failed} onSave={(v) => save(v, scans)} onDraft={(v) => draft(v, scans)}
      onCancel={() => setState({ step: "choose" })} />;
  }
  if (state.step === "reading") {
    return <ReadingProgress lang={lang} progress={state.progress} onCancel={() => { running.current?.abort(); setState({ step: "choose" }); }} />;
  }
  return (
    <>
      {state.problem && <p className="error" role="alert">{d.problems[state.problem]}</p>}
      <PdfDrop lang={lang} onFile={(file) => read(() => file)} onSample={() => read(sample)} />
      <DraftList lang={lang} />
    </>
  );
}
