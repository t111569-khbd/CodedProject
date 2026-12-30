"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkValues, readValues, safeNext, type AccountProblem, type FormState } from "./account";
import { database, getUser } from "./session";
import { removeFilesOf } from "./storage";
import { isLang, type Lang } from "./types";

const PROBLEMS: Record<string, AccountProblem> = {
  invalid_credentials: "wrong", email_not_confirmed: "confirm", user_already_exists: "taken", email_exists: "taken",
  weak_password: "weak", user_banned: "suspended", over_request_rate_limit: "busy", over_email_send_rate_limit: "busy",
};

function failed(error: { code?: string; message: string }): FormState {
  const problem = PROBLEMS[error.code ?? ""] ?? "failed";
  if (problem === "failed") console.error("Account request failed:", error.code, error.message);
  return { problem };
}

function readTarget(data: FormData): string {
  const lang = data.get("lang");
  return safeNext(data.get("next"), typeof lang === "string" && isLang(lang) ? lang : "ar");
}

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  const { email, password } = readValues(data);
  // Only checks that both are filled in. An older password may follow older rules.
  const fields = { ...(!email && { email: "required" as const }), ...(!password && { password: "required" as const }) };
  if (Object.keys(fields).length) return { fields };
  const { error } = await (await database()).auth.signInWithPassword({ email, password });
  if (error) return failed(error);
  redirect(readTarget(data));
}

export async function signUp(_: FormState, data: FormData): Promise<FormState> {
  const values = readValues(data);
  const fields = checkValues(values, ["name", "email", "password", "department", "phone"]);
  if (fields) return { fields };
  const { name, email, password, department, phone } = values;
  // The database makes the profile from these details, together with the account.
  const { data: made, error } = await (await database()).auth.signUp({
    email, password, options: { data: { name, department_id: department, phone } },
  });
  if (error) return failed(error);
  if (!made.session) return { problem: "confirm" };
  redirect(readTarget(data));
}

export async function saveProfile(_: FormState, data: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { problem: "failed" };
  const values = readValues(data);
  const fields = checkValues(values, ["name", "department", "phone"]);
  if (fields) return { fields };
  const { data: saved, error } = await (await database()).from("profiles")
    .update({ name: values.name, department_id: values.department, phone: values.phone }).eq("id", user.id).select("id");
  if (error) return failed(error);
  if (!saved.length) return { problem: "failed" };
  // The name is also in the header of every page.
  revalidatePath("/", "layout");
  return { done: true };
}

export async function signOut(lang: Lang): Promise<void> {
  await (await database()).auth.signOut({ scope: "local" });
  redirect(`/${isLang(lang) ? lang : "ar"}/signin`);
}

/** Deletes the account of the person who is signed in, and its profile. */
export async function deleteAccount(): Promise<{ problem?: "lastAdmin" | "failed" }> {
  const user = await getUser();
  if (!user) return { problem: "failed" };
  const db = await database();
  const { error } = await db.rpc("delete_my_account");
  if (error) {
    if (error.message.includes("last_admin")) return { problem: "lastAdmin" };
    console.error("Account was not deleted:", error.message);
    return { problem: "failed" };
  }
  await removeFilesOf(user.id);
  await db.auth.signOut({ scope: "local" });
  return {};
}
