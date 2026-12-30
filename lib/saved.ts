"use client";
import { useSyncExternalStore } from "react";
import type { Doc } from "./types";

/** Documents added from a PDF. They are kept in this browser only, apart for each account. */
const OLD_KEY = "saved-documents-v1";
const keyOf = (owner: string) => `${OLD_KEY}:${owner}`;
const NONE: Doc[] = [];
const listeners = new Set<() => void>();
/** The last text read for each key, so the same list is returned until it changes. */
const seen = new Map<string, { raw: string | null; docs: Doc[] }>();

function read(key: string): Doc[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(key); } catch { return NONE; }
  const last = seen.get(key);
  if (last && last.raw === raw) return last.docs;
  let docs = NONE;
  try {
    const value = raw ? JSON.parse(raw) : NONE;
    if (Array.isArray(value)) docs = value;
  } catch {}
  seen.set(key, { raw, docs });
  return docs;
}

const announce = () => listeners.forEach((l) => l());

function write(owner: string, docs: Doc[]): boolean {
  try { localStorage.setItem(keyOf(owner), JSON.stringify(docs)); } catch { return false; }
  announce();
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useSavedDocs = (owner: string) => useSyncExternalStore(subscribe, () => read(keyOf(owner)), () => NONE);
/** False during the first render, before the browser storage can be read. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);
export const saveDoc = (owner: string, doc: Doc) => write(owner, [doc, ...read(keyOf(owner)).filter((d) => d.id !== doc.id)]);
export const removeDoc = (owner: string, id: string) => write(owner, read(keyOf(owner)).filter((d) => d.id !== id));

/** Documents added before accounts existed go to the first account that signs in. */
export function claimOldDocs(owner: string) {
  const old = read(OLD_KEY);
  if (old.length && write(owner, [...read(keyOf(owner)), ...old])) localStorage.removeItem(OLD_KEY);
}

/** Used when the account is deleted. */
export function forgetDocs(owner: string) {
  try { localStorage.removeItem(keyOf(owner)); } catch {}
  announce();
}
