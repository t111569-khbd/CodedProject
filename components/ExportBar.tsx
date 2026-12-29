"use client";
import { downloadFile, printArea } from "@/lib/browser";
import { t } from "@/lib/dictionary";
import { citation, toCsv } from "@/lib/format";
import { docPath, type Doc, type Lang } from "@/lib/types";
import { Button } from "./Button";
import { CopyButton } from "./CopyButton";
import { useLists } from "./ListsProvider";

/** Take the current results out as a file, a copied list or a printed page. */
export function ExportBar({ docs, lang }: { docs: Doc[]; lang: Lang }) {
  const d = t(lang);
  const lists = useLists();
  const asList = () => docs.map((x) => `${citation(x, lang)}: ${x.title[lang]}\n${location.origin}${docPath(lang, x)}`).join("\n\n");
  const asCsv = () => downloadFile("results.csv", toCsv(docs, lang, lists, d.csvHeadings, [d.inForce, d.cancelled], location.origin), "text/csv;charset=utf-8");
  return (
    <div className="export-bar no-print">
      <Button look="line" onClick={asCsv}>{d.exportCsv}</Button>
      <CopyButton look="line" lang={lang} getText={asList}>{d.copyList}</CopyButton>
      <Button look="line" onClick={() => printArea("results")}>{d.printList}</Button>
    </div>
  );
}
