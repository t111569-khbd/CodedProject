"use client";
import { useRouter } from "next/navigation";
import { t } from "@/lib/dictionary";
import { removeDoc, useReady, useSavedDocs } from "@/lib/saved";
import { SECTION_OF, type Lang } from "@/lib/types";
import { useAccountId } from "./AccountProvider";
import { Button } from "./Button";
import { DocReader } from "./DocReader";
import { NotFoundMessage } from "./NotFoundMessage";

export function SavedDocument({ id, lang }: { id: string; lang: Lang }) {
  const d = t(lang);
  const router = useRouter();
  const owner = useAccountId();
  const doc = useSavedDocs(owner).find((x) => x.id === id);
  const ready = useReady();
  if (!ready) return <p className="empty" role="status">{d.loading}</p>;
  if (!doc) return <NotFoundMessage />;

  function remove() {
    if (!window.confirm(d.confirmRemove)) return;
    router.push(`/${lang}/${SECTION_OF[doc!.type]}`);
    removeDoc(owner, id);
  }
  return (
    <DocReader doc={doc} lang={lang}>
      <p className="note note-row no-print">{d.savedNote}<Button look="danger" onClick={remove}>{d.remove}</Button></p>
    </DocReader>
  );
}
