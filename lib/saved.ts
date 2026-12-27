"use client";
import { useSyncExternalStore } from "react";
import type { Doc } from "./types";

/** Documents added from a PDF. They are kept in this browser only. */
const KEY = "saved-documents-v1";
const NONE: Doc[] = [];
const listeners = new Set<() => void>();
let rawSeen: string | null = null;
let parsed: Doc[] = NONE;

function read(): Doc[] {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { return NONE; }
  if (raw === rawSeen) return parsed;
  rawSeen = raw;
  try {
    const value = raw ? JSON.parse(raw) : NONE;
    parsed = Array.isArray(value) ? value : NONE;
  } catch { parsed = NONE; }
  return parsed;
}

function write(docs: Doc[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(docs)); } catch { return false; }
  listeners.forEach((l) => l());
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

export const useSavedDocs = () => useSyncExternalStore(subscribe, read, () => NONE);
/** False during the first render, before the browser storage can be read. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);
export const saveDoc = (doc: Doc) => write([doc, ...read().filter((d) => d.id !== doc.id)]);
export const removeDoc = (id: string) => write(read().filter((d) => d.id !== id));
