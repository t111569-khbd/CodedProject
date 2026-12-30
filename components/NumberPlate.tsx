import type { Doc, Lang } from "@/lib/types";
import { t } from "@/lib/dictionary";

/** The document's type, number and year, coloured by type. */
export function NumberPlate({ doc, lang, large }: { doc: Doc; lang: Lang; large?: boolean }) {
  return (
    <span className={`plate${large ? " plate-large" : ""}`} data-type={doc.type}>
      <span className="plate-type">{t(lang).types[doc.type]}</span>
      <span className={`plate-number${doc.number.length > 4 ? " plate-number-long" : ""}`}>{doc.number}</span>
      <span className="plate-year">{doc.year}</span>
    </span>
  );
}
