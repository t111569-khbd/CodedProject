"use client";
import { useState } from "react";
import { t } from "@/lib/dictionary";
import type { ScanPage } from "@/lib/pdf";
import type { Doubt } from "@/lib/scan-lines";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

const share = (part: number, whole: number) => `${(part / whole) * 100}%`;

/** The scanned page with every doubtful word marked, to compare with the text. */
export function ScanCheck({ lang, scans, onPick }: { lang: Lang; scans: ScanPage[]; onPick: (doubt: Doubt) => void }) {
  const d = t(lang);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number>();
  const scan = scans[at];
  const open = (next: number) => { setAt(next); setPicked(undefined); };

  return (
    <section className="scan-check" aria-label={d.scanCheck}>
      <h3>{d.scanCheck}</h3>
      <p className="field-hint">{scan.doubts.length ? d.doubtsFound(scan.doubts.length) : d.noDoubts}</p>
      {scans.length > 1 && (
        <div className="scan-pages">
          <Button look="line" disabled={at === 0} onClick={() => open(at - 1)}>{d.previousPage}</Button>
          <span>{d.pageNumber(scan.page)}</span>
          <Button look="line" disabled={at === scans.length - 1} onClick={() => open(at + 1)}>{d.nextPage}</Button>
        </div>
      )}
      <div className="scan-view" tabIndex={0} role="group" aria-label={d.pageNumber(scan.page)}>
        <div className="scan-sheet">
          {/* The picture is made in the browser, so next/image cannot help here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={scan.image} width={scan.width} height={scan.height} alt={d.pageNumber(scan.page)} />
          {scan.doubts.map(({ text, bbox, ...rest }, i) => (
            <button key={i} type="button" className="doubt" aria-pressed={picked === i} aria-label={d.checkWord(text)} title={text}
              style={{ left: share(bbox.x0, scan.width), top: share(bbox.y0, scan.height), width: share(bbox.x1 - bbox.x0, scan.width), height: share(bbox.y1 - bbox.y0, scan.height) }}
              onClick={() => { setPicked(i); onPick({ text, bbox, ...rest }); }} />
          ))}
        </div>
      </div>
    </section>
  );
}
