"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/dictionary";
import { extractFields, type Extracted } from "@/lib/extract";
import { PdfError, readPdf, type PdfProblem, type Progress } from "@/lib/pdf";
import { saveDoc } from "@/lib/saved";
import { maskCivilIds } from "@/lib/text";
import { docPath, type Doc, type Lang } from "@/lib/types";
import { ExtractedForm } from "./ExtractedForm";
import { PdfDrop } from "./PdfDrop";
import { ReadingProgress } from "./ReadingProgress";

type State =
  | { step: "choose"; problem?: PdfProblem }
  | { step: "reading"; progress: Progress }
  | { step: "review"; found: Extracted; scannedPages: number[]; failed: boolean };

const same = <T,>(value: T) => ({ ar: value, en: value });
const paragraphs = (text: string) => text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
const mask = (text: string) => maskCivilIds(text).text;

export function PdfImport({ lang }: { lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const [state, setState] = useState<State>({ step: "choose" });
  const running = useRef<AbortController>(null);
  // Stop reading when the user leaves the page.
  useEffect(() => () => running.current?.abort(), []);

  async function read(getFile: () => File | Promise<File>) {
    const control = new AbortController();
    running.current = control;
    setState({ step: "reading", progress: { page: 0, total: 0 } });
    try {
      const { text, scannedPages } = await readPdf(await getFile(), (progress) => setState({ step: "reading", progress }), control.signal);
      if (control.signal.aborted) return;
      setState({ step: "review", found: extractFields(text), scannedPages, failed: false });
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

  function save(v: Extracted, found: Extracted, scannedPages: number[]) {
    const memo = v.type === "law" ? paragraphs(mask(v.memo)) : [];
    const doc: Doc = {
      id: `my-${Date.now().toString(36)}`, type: v.type, number: v.number, year: v.year, date: v.date,
      reference: mask(v.reference.trim()), topic: v.topic, jobs: v.jobs, related: [], title: same(mask(v.title.trim())),
      body: same(paragraphs(mask(v.body))), ...(memo.length ? { memo: same(memo) } : {}), savedLang: found.lang,
    };
    if (saveDoc(doc)) router.push(docPath(lang, doc));
    else setState({ step: "review", found, scannedPages, failed: true });
  }

  if (state.step === "review") {
    const { found, scannedPages, failed } = state;
    return <ExtractedForm lang={lang} found={found} scannedPages={scannedPages} failed={failed} onSave={(v) => save(v, found, scannedPages)} onCancel={() => setState({ step: "choose" })} />;
  }
  if (state.step === "reading") {
    return <ReadingProgress lang={lang} progress={state.progress} onCancel={() => { running.current?.abort(); setState({ step: "choose" }); }} />;
  }
  return (
    <>
      {state.problem && <p className="error" role="alert">{d.problems[state.problem]}</p>}
      <PdfDrop lang={lang} onFile={(file) => read(() => file)} onSample={() => read(sample)} />
    </>
  );
}
