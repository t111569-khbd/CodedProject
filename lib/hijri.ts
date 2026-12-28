import type { Lang } from "./types.ts";

/** Converts dates with the Aladhan service. Only the date is sent. */
const API = "https://api.aladhan.com/v1";
const PLACE = "city=Kuwait&country=Kuwait&method=9";

export type Hijri = { day: string; month: string; year: string };
export const NO_HIJRI: Hijri = { day: "", month: "", year: "" };

export const HIJRI_MONTHS: Record<Lang, string[]> = {
  ar: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
  en: ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"],
};

export const formatHijri = (h: Hijri, lang: Lang) =>
  `${h.day} ${HIJRI_MONTHS[lang][Number(h.month) - 1]} ${h.year} ${lang === "ar" ? "هـ" : "AH"}`;

/** Years the site accepts: 1900 to 2099, and the matching Hijri years. */
export const isGregorian = (iso: string) => /^(19|20)\d{2}-\d{2}-\d{2}$/.test(iso);
export const isComplete = (h: Hijri) => !!h.day && !!h.month && /^1[345]\d{2}$/.test(h.year);

type ApiHijri = { day: string; year: string; month: { number: number; days?: number } };
type ApiDate = { hijri: ApiHijri; gregorian: { date: string } };

const pad = (n: string) => n.padStart(2, "0");
const answers = new Map<string, unknown>();

async function ask<T>(path: string): Promise<T> {
  if (answers.has(path)) return answers.get(path) as T;
  const response = await fetch(`${API}/${path}`, { signal: AbortSignal.timeout(10_000), credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok) throw new Error(`Date service answered ${response.status}`);
  const { data } = await response.json();
  answers.set(path, data);
  return data;
}

/** "2026-12-27" to 18 Rajab 1448 */
export async function toHijri(iso: string): Promise<Hijri> {
  const [y, m, d] = iso.split("-");
  const { date } = await ask<{ date: ApiDate }>(`timingsByCity/${d}-${m}-${y}?${PLACE}`);
  const found = { day: String(Number(date.hijri.day)), month: String(date.hijri.month.number), year: date.hijri.year };
  if (!isComplete(found)) throw new Error("Unexpected answer from the date service");
  return found;
}

/** 18 Rajab 1448 to "2026-12-27". Returns null when the month has no such day. */
export async function toGregorian(h: Hijri): Promise<string | null> {
  const { gregorian } = await ask<ApiDate>(`hToG/${pad(h.day)}-${pad(h.month)}-${h.year}`);
  const [d, m, y] = gregorian.date.split("-");
  const iso = `${y}-${m}-${d}`;
  if (!isGregorian(iso)) throw new Error("Unexpected answer from the date service");
  // The service accepts day 30 in a 29-day month, so convert back and compare.
  const back = await toHijri(iso);
  return back.day === h.day && back.month === h.month ? iso : null;
}
