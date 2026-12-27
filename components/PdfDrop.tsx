"use client";
import { useId, useState } from "react";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

export function PdfDrop({ lang, onFile, onSample }: { lang: Lang; onFile: (file: File) => void; onSample: () => void }) {
  const d = t(lang);
  const id = useId();
  const [over, setOver] = useState(false);
  return (
    <div
      className={over ? "drop drop-over" : "drop"}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const file = e.dataTransfer.files[0];
        if (file) onFile(file);
      }}
    >
      <input id={id} type="file" accept="application/pdf,.pdf" className="visually-hidden"
        onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) onFile(file); }} />
      <label htmlFor={id} className="btn btn-solid">{d.choose}</label>
      <p>{d.drop}</p>
      <Button look="quiet" onClick={onSample}>{d.trySample}</Button>
    </div>
  );
}
