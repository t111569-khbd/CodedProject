"use client";
import { useMemo, useState } from "react";
import { deleteDocument, setCancelled } from "@/lib/admin-actions";
import { t } from "@/lib/dictionary";
import { citation } from "@/lib/format";
import { EMPTY_QUERY, searchDocs } from "@/lib/search";
import { docKey, type Doc, type Lang } from "@/lib/types";
import { ButtonLink } from "./Button";
import { ConfirmButton } from "./ConfirmButton";
import { DocRow } from "./DocRow";
import { useLists } from "./ListsProvider";

/** All documents, with buttons to edit each one or change its status. `ids` holds the database id of each document. */
export function ManageDocs({ lang, docs, ids }: { lang: Lang; docs: Doc[]; ids: Record<string, number> }) {
  const d = t(lang);
  const lists = useLists();
  const [q, setQ] = useState("");
  const found = useMemo(() => searchDocs(docs, { ...EMPTY_QUERY, q }, lists), [docs, q, lists]);

  function status(doc: Doc) {
    const words = doc.cancelled ? d.restoreDoc : d.cancelDoc;
    const run = async () => ((await setCancelled(ids[docKey(doc)], !doc.cancelled)).done ? undefined : d.accountProblems.failed);
    return <ConfirmButton key={String(!!doc.cancelled)} lang={lang} look="line" label={words.label} title={words.title} text={doc.title[lang]} confirm={words.label} run={run} />;
  }
  return (
    <>
      <div className="manage-bar">
        <input type="search" value={q} aria-label={d.searchLabel} placeholder={d.placeholder} onChange={(e) => setQ(e.target.value)} />
        <ButtonLink href={`/${lang}/manage/documents/new`}>{d.addDocument}</ButtonLink>
      </div>
      <p className="manage-count" role="status">{d.docsCount(found.length)}</p>
      {found.length > 0 && (
        <ul className="rows">
          {found.map((doc) => (
            <DocRow key={docKey(doc)} doc={doc} lang={lang} q={q} brief>
              <div className="tools row-tools">
                <ButtonLink look="line" href={`/${lang}/manage/documents/${ids[docKey(doc)]}`}>{d.edit}</ButtonLink>
                {status(doc)}
                <ConfirmButton lang={lang} look="danger" label={d.deleteEntry} title={d.deleteDocTitle} text={`${citation(doc, lang)}. ${d.deleteDocText}`} confirm={d.deleteDocConfirm}
                  run={async () => ((await deleteDocument(ids[docKey(doc)])).done ? undefined : d.accountProblems.failed)} />
              </div>
            </DocRow>
          ))}
        </ul>
      )}
    </>
  );
}
