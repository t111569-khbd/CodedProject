"use client";
import { browserList } from "./browser-list";
import { toParagraphs, type Draft } from "./draft";
import type { Extracted } from "./extract";
import { maskCivilIds } from "./text";
import type { Doc } from "./types";

export { useReady } from "./browser-list";

/** Documents added from a PDF, and drafts of new ones. They are kept in this browser only, apart for each account. */
const OLD_KEY = "saved-documents-v1";
const docs = browserList<Doc>(OLD_KEY);
const drafts = browserList<Draft>("drafts-v1");

export const { useItems: useSavedDocs, save: saveDoc, remove: removeDoc } = docs;
export const { useItems: useDrafts, remove: removeDraft } = drafts;
export const saveDraft = (owner: string, draft: Draft) => drafts.save(owner, { ...draft, updated: Date.now() });

const same = <T,>(value: T) => ({ ar: value, en: value });
const hide = (text: string) => maskCivilIds(text).text;

/** Makes a document of the user's own. Anything that looks like a civil ID is hidden. */
export function ownDoc(v: Omit<Extracted, "hiddenIds">): Doc {
  const memo = v.type === "law" ? toParagraphs(hide(v.memo)) : [];
  return {
    id: `my-${Date.now().toString(36)}`, type: v.type, number: v.number, year: v.year, date: v.date,
    reference: hide(v.reference.trim()), topic: v.topic, jobs: v.jobs, related: [], title: same(hide(v.title.trim())),
    body: same(toParagraphs(hide(v.body))), ...(memo.length ? { memo: same(memo) } : {}), savedLang: v.lang,
  };
}

/** Documents added before accounts existed go to the first account that signs in. */
export function claimOldDocs(owner: string) {
  const old = docs.readKey(OLD_KEY);
  if (old.length && docs.write(owner, [...docs.read(owner), ...old])) localStorage.removeItem(OLD_KEY);
}

/** Used when the account is deleted. */
export function forgetDocs(owner: string) {
  docs.forget(owner);
  drafts.forget(owner);
}
