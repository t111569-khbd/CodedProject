import { fold } from "./text.ts";
import type { Lang } from "./types.ts";

/** Rules for the sign-in, sign-up and profile forms. */
export type AccountField = "name" | "email" | "password" | "department" | "phone";
export type FieldProblem = "required" | "name" | "email" | "password" | "phone";
export type AccountProblem = "wrong" | "taken" | "weak" | "confirm" | "busy" | "suspended" | "failed";
export type FormState = { fields?: Partial<Record<AccountField, FieldProblem>>; problem?: AccountProblem; done?: boolean };
export type Values = Record<AccountField, string>;

export const MIN_PASSWORD = 8;

const text = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
};

/** Accepts Arabic digits, spaces, dashes and the Kuwait code. Returns eight digits when the number is valid. */
export const cleanPhone = (value: string) => fold(value).replace(/[\s()-]/g, "").replace(/^(\+|00)965(?=\d{8}$)/, "");

export const readValues = (data: FormData): Values => ({
  name: text(data, "name").trim().replace(/\s+/g, " "),
  email: text(data, "email").trim().toLowerCase(),
  password: text(data, "password"),
  department: text(data, "department"),
  phone: cleanPhone(text(data, "phone")),
});

const RULES: Partial<Record<AccountField, (value: string) => boolean>> = {
  name: (v) => v.length >= 2 && v.length <= 100,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  password: (v) => v.length >= MIN_PASSWORD,
  phone: (v) => /^[0-9]{8}$/.test(v),
};

/** Returns the fields that need fixing, or nothing when all are fine. */
export function checkValues(values: Values, fields: AccountField[]): FormState["fields"] {
  const found: NonNullable<FormState["fields"]> = {};
  for (const field of fields) {
    if (!values[field]) found[field] = "required";
    else if (RULES[field]?.(values[field]) === false) found[field] = field as FieldProblem;
  }
  return Object.keys(found).length ? found : undefined;
}

/** The page to open after signing in: only pages of this site, in the language chosen now. */
export function safeNext(next: unknown, lang: Lang): string {
  const rest = typeof next === "string" ? /^\/(?:ar|en)((?:[/?].*)?)$/.exec(next)?.[1] : undefined;
  return rest === undefined || /^\/sign(in|up)\b/.test(rest) ? `/${lang}` : `/${lang}${rest}`;
}

/** Address of the sign-in or sign-up page that keeps the wanted page. */
export function accountPath(page: "signin" | "signup", lang: Lang, next?: string): string {
  const target = safeNext(next, lang);
  return `/${lang}/${page}${target === `/${lang}` ? "" : `?next=${encodeURIComponent(target)}`}`;
}
