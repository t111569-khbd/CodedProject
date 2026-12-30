import { loadDocRows, loadDocumentFiles } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { citation } from "@/lib/format";
import { toDocs, type DocRow } from "@/lib/library";
import type { Lang } from "@/lib/types";
import { DocForm } from "./DocForm";
import { FileList } from "./FileList";
import { FileUpload } from "./FileUpload";
import { PageHeading } from "./PageHeading";

/** The screen that adds a document, or edits `row`. */
export async function DocEditor({ lang, row }: { lang: Lang; row?: DocRow }) {
  const d = t(lang);
  const rows = (await loadDocRows()).filter((x) => x.id !== row?.id);
  const docs = toDocs(rows);
  const others = rows.map((x, i) => ({ id: String(x.id), label: citation(docs[i], lang) }));
  return (
    <>
      <PageHeading title={row ? d.editDocument : d.addDocument} text={d.documentFormText} />
      <DocForm key={row?.id ?? "new"} lang={lang} row={row} others={others} />
      <section className="block">
        <h2>{d.files}</h2>
        {row ? (
          <>
            <FileUpload lang={lang} documentId={row.id} />
            <FileList lang={lang} kind="document" files={await loadDocumentFiles(row.id)} canDelete />
          </>
        ) : <p>{d.filesAfterSave}</p>}
      </section>
    </>
  );
}
