"use client";
import { t } from "@/lib/dictionary";
import { useDrafts, useReady } from "@/lib/saved";
import type { Lang } from "@/lib/types";
import { useAccountId } from "./AccountProvider";
import { DraftEditor } from "./DraftEditor";
import { NotFoundMessage } from "./NotFoundMessage";

/** Finds a draft in this browser and opens it. */
export function SavedDraft({ id, lang }: { id: string; lang: Lang }) {
  const owner = useAccountId();
  const draft = useDrafts(owner).find((x) => x.id === id);
  const ready = useReady();
  if (!ready) return <p className="empty" role="status">{t(lang).loading}</p>;
  return draft ? <DraftEditor key={id} lang={lang} owner={owner} initial={draft} /> : <NotFoundMessage />;
}
