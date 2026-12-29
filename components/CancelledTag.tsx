import { t } from "@/lib/dictionary";
import type { Doc, Lang } from "@/lib/types";

/** Shown only on documents that no longer apply. */
export function CancelledTag({ doc, lang }: { doc: Doc; lang: Lang }) {
  return doc.cancelled ? <strong className="tag-cancelled">{t(lang).cancelled}</strong> : null;
}
