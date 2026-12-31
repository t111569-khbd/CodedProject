"use client";
import { useSyncExternalStore } from "react";

/** Lists that are kept in this browser only, apart for each account. */
const listeners = new Set<() => void>();
const announce = () => listeners.forEach((l) => l());

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function browserList<T extends { id: string }>(name: string) {
  const keyOf = (owner: string) => `${name}:${owner}`;
  const NONE: T[] = [];
  /** The last text read for each key, so the same list is returned until it changes. */
  const seen = new Map<string, { raw: string | null; items: T[] }>();

  function readKey(key: string): T[] {
    let raw: string | null = null;
    try { raw = localStorage.getItem(key); } catch { return NONE; }
    const last = seen.get(key);
    if (last && last.raw === raw) return last.items;
    let items = NONE;
    try {
      const value = raw ? JSON.parse(raw) : NONE;
      if (Array.isArray(value)) items = value;
    } catch {}
    seen.set(key, { raw, items });
    return items;
  }

  const read = (owner: string) => readKey(keyOf(owner));
  /** False when the browser has no room left. */
  function write(owner: string, items: T[]): boolean {
    try { localStorage.setItem(keyOf(owner), JSON.stringify(items)); } catch { return false; }
    announce();
    return true;
  }

  return {
    readKey, read, write,
    useItems: (owner: string) => useSyncExternalStore(subscribe, () => read(owner), () => NONE),
    save: (owner: string, item: T) => write(owner, [item, ...read(owner).filter((x) => x.id !== item.id)]),
    remove: (owner: string, id: string) => write(owner, read(owner).filter((x) => x.id !== id)),
    forget(owner: string) {
      try { localStorage.removeItem(keyOf(owner)); } catch {}
      announce();
    },
  };
}

/** False during the first render, before the browser storage can be read. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);
