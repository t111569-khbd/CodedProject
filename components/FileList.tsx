"use client";
import { t } from "@/lib/dictionary";
import { deleteFile } from "@/lib/file-actions";
import { extensionOf, sizeLabel, type FileKind, type StoredFile } from "@/lib/files";
import { formatDate } from "@/lib/format";
import type { Lang } from "@/lib/types";
import { ConfirmButton } from "./ConfirmButton";

/** Stored files with a download button, and a delete button for those who may delete. */
export function FileList({ lang, kind, files, canDelete }: { lang: Lang; kind: FileKind; files: StoredFile[]; canDelete: boolean }) {
  const d = t(lang);
  if (!files.length) return <p className="empty">{d.noFiles}</p>;
  return (
    <ul className="rows">
      {files.map((file) => (
        <li key={file.id} className="row user-row">
          <span className="file-type" aria-hidden="true">{extensionOf(file.name).toUpperCase()}</span>
          <div className="user-main">
            <strong><bdi>{file.name}</bdi></strong>
            <span className="row-meta">
              <span>{sizeLabel(file.size, lang)}</span>
              <span>{formatDate(file.created_at.slice(0, 10), lang)}</span>
            </span>
          </div>
          <div className="tools">
            <a className="btn btn-line" href={`/${lang}/files/${kind}/${file.id}`} aria-label={`${d.download}: ${file.name}`}>{d.download}</a>
            {canDelete && (
              <ConfirmButton lang={lang} look="danger" label={d.deleteEntry} title={d.deleteFileTitle} text={`${file.name}. ${d.deleteEntryText}`} confirm={d.deleteEntry}
                run={async () => ((await deleteFile(kind, file.id)).done ? undefined : d.accountProblems.failed)} />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
