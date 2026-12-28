"use client";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/dictionary";
import { HIJRI_MONTHS, isComplete, isGregorian, NO_HIJRI, toGregorian, toHijri, type Hijri } from "@/lib/hijri";
import { latinDigits } from "@/lib/text";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";
import { Field, SelectField } from "./Field";

type Status = "" | "loading" | "failed" | "noDay";

/** One date in both calendars. Filling either one fills the other. The value is the Gregorian date. */
export function DatePair({ lang, label, value, hint, onChange }: {
  lang: Lang; label: string; value: string; hint?: string; onChange: (iso: string) => void;
}) {
  const d = t(lang);
  const [hijri, setHijri] = useState<Hijri>(NO_HIJRI);
  const [status, setStatus] = useState<Status>("");
  /** The Gregorian date that the Hijri fields already show. */
  const shown = useRef("");
  /** Only the latest request may change the fields. */
  const turn = useRef(0);

  useEffect(() => {
    if (value === shown.current) return;
    shown.current = value;
    const mine = ++turn.current;
    async function fill() {
      const known = isGregorian(value);
      setHijri(NO_HIJRI);
      setStatus(known ? "loading" : "");
      if (!known) return;
      try {
        const found = await toHijri(value);
        if (mine === turn.current) { setHijri(found); setStatus(""); }
      } catch {
        if (mine === turn.current) setStatus("failed");
      }
    }
    void fill();
  }, [value]);

  async function changeHijri(part: Partial<Hijri>) {
    const next = { ...hijri, ...part };
    const mine = ++turn.current;
    setHijri(next);
    // Until the answer arrives there is no valid date, so an old one is never kept by mistake.
    shown.current = "";
    onChange("");
    if (!isComplete(next)) return setStatus("");
    setStatus("loading");
    try {
      const iso = await toGregorian(next);
      if (mine !== turn.current) return;
      if (iso) { shown.current = iso; onChange(iso); }
      setStatus(iso ? "" : "noDay");
    } catch {
      if (mine === turn.current) setStatus("failed");
    }
  }

  function clear() {
    turn.current++;
    shown.current = "";
    setHijri(NO_HIJRI);
    setStatus("");
    onChange("");
  }

  const started = !!(hijri.day || hijri.month || hijri.year);
  const message = status === "loading" ? d.dateLoading : status === "failed" ? d.dateFailed : status === "noDay" ? d.dateNoDay
    : started && !isComplete(hijri) ? d.dateIncomplete : value || started ? "" : hint ?? "";
  const blank = { value: "", label: "—" };

  return (
    <fieldset className="field field-wide date-pair">
      <legend className="field-label">{label}</legend>
      <div className="date-parts">
        <Field label={d.gregorian}>
          <input type="date" min="1900-01-01" max="2099-12-31" value={value} onChange={(e) => onChange(e.target.value)} />
        </Field>
        <div className="hijri-parts" role="group" aria-label={d.hijri}>
          <SelectField label={d.hijriDay} value={hijri.day} onChange={(day) => changeHijri({ day })}
            options={[blank, ...Array.from({ length: 30 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))]} />
          <SelectField label={d.hijriMonth} value={hijri.month} onChange={(month) => changeHijri({ month })}
            options={[blank, ...HIJRI_MONTHS[lang].map((name, i) => ({ value: String(i + 1), label: name }))]} />
          <Field label={d.hijriYear}>
            <input inputMode="numeric" maxLength={4} placeholder="1448" value={hijri.year}
              onChange={(e) => changeHijri({ year: latinDigits(e.target.value).replace(/\D/g, "") })} />
          </Field>
        </div>
        {(value || started) && <Button look="quiet" onClick={clear}>{d.dateClear}</Button>}
      </div>
      <p className={status === "failed" || status === "noDay" ? "field-hint field-problem" : "field-hint"} role="status">{message}</p>
    </fieldset>
  );
}
