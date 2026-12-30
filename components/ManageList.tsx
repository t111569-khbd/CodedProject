"use client";
import { useState } from "react";
import { deleteEntry } from "@/lib/admin-actions";
import { t } from "@/lib/dictionary";
import type { ListRow } from "@/lib/library";
import type { ListName } from "@/lib/list-form";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { ConfirmButton } from "./ConfirmButton";
import { EntryForm } from "./EntryForm";

/** Topics, job titles or departments. Entries in use can be renamed but not deleted. */
export function ManageList({ lang, list, rows, used }: { lang: Lang; list: ListName; rows: ListRow[]; used: string[] }) {
  const d = t(lang);
  /** The id of the open entry, or "" for a new one. */
  const [open, setOpen] = useState<string | null>(null);
  const close = () => setOpen(null);
  const count = (id: string) => used.filter((x) => x === id).length;
  const uses = list === "departments" ? d.usersCount : d.docsCount;

  return (
    <>
      {open === "" ? <div className="profile entry-new"><h2>{d.addEntry}</h2><EntryForm lang={lang} list={list} onClose={close} /></div>
        : <Button className="entry-new" onClick={() => setOpen("")}>{d.addEntry}</Button>}
      <ul className="rows">
        {rows.map((row) => (
          <li key={row.id} className="row user-row">
            {open === row.id ? <div className="entry-edit"><EntryForm lang={lang} list={list} row={row} onClose={close} /></div> : (
              <>
                <div className="user-main">
                  <strong>{lang === "en" && row.name_en ? row.name_en : <bdi>{row.name_ar}</bdi>}</strong>
                  <span className="row-meta">
                    <bdi>{lang === "en" ? row.name_en && row.name_ar : row.name_en}</bdi>
                    <span>{uses(count(row.id))}</span>
                  </span>
                </div>
                <div className="tools">
                  <Button look="line" onClick={() => setOpen(row.id)}>{d.edit}</Button>
                  {count(row.id) === 0 && (
                    <ConfirmButton lang={lang} look="danger" label={d.deleteEntry} title={d.deleteEntryTitle(lang === "en" && row.name_en ? row.name_en : row.name_ar)} text={d.deleteEntryText} confirm={d.deleteEntry}
                      run={async () => { const { problem } = await deleteEntry(list, row.id); return problem && d.entryProblems[problem]; }} />
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="field-hint entry-note">{d.usedEntries}</p>
    </>
  );
}
