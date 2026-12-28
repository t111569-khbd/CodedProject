"use client";
import { useEffect, useState } from "react";
import { formatHijri, isGregorian, toHijri, type Hijri } from "@/lib/hijri";
import type { Lang } from "@/lib/types";

/** The Hijri form of a Gregorian date. Shows nothing when the service cannot be reached. */
export function HijriDate({ iso, lang }: { iso: string; lang: Lang }) {
  const [found, setFound] = useState<{ iso: string; hijri: Hijri }>();
  useEffect(() => {
    if (!isGregorian(iso)) return;
    let current = true;
    toHijri(iso).then((hijri) => { if (current) setFound({ iso, hijri }); }, () => {});
    return () => { current = false; };
  }, [iso]);
  return found?.iso === iso ? <span className="hijri-date">{formatHijri(found.hijri, lang)}</span> : null;
}
