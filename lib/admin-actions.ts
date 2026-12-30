"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loadDocRows, loadListRows, loadLists } from "./db";
import { checkDoc, readDoc, type DocFormState } from "./document-form";
import { checkEntry, isListName, newId, readEntry, TABLE_OF, type EntryFormState, type ListName } from "./list-form";
import { database, getProfile, isAdmin, type Role, type Status } from "./session";
import { PLACE_OF, removeFiles, removeFilesOf } from "./storage";
import { docPath, isLang } from "./types";

/** The database checks the role again, so these rules hold even without this check. */
const allowed = async () => isAdmin(await getProfile());

/** Adds a document when `id` is null, and edits it otherwise. */
export async function saveDocument(id: number | null, _: DocFormState, data: FormData): Promise<DocFormState> {
  if (!(await allowed())) return { problem: "failed" };
  const doc = readDoc(data);
  const fields = checkDoc(doc);
  if (fields) return { fields };
  const [rows, lists] = await Promise.all([loadDocRows(), loadLists()]);
  // Keep only links that lead somewhere, and never to the document itself.
  doc.job_ids = (doc.job_ids ?? []).filter((x) => lists.jobs.some((job) => job.id === x));
  doc.related_ids = (doc.related_ids ?? []).filter((x) => x !== id && rows.some((row) => row.id === x));
  const table = (await database()).from("documents");
  const { data: saved, error } = await (id === null ? table.insert(doc) : table.update(doc).eq("id", id)).select("id");
  if (error?.code === "23505") return { problem: "docTaken" };
  if (error || !saved.length) {
    console.error("Document was not saved:", error?.code, error?.message);
    return { problem: "failed" };
  }
  revalidatePath("/", "layout");
  const lang = data.get("lang");
  redirect(docPath(typeof lang === "string" && isLang(lang) ? lang : "ar", { type: doc.type, id: `${doc.number}-${doc.year}` }));
}

export async function setCancelled(id: number, cancelled: boolean): Promise<{ done: boolean }> {
  if (!(await allowed())) return { done: false };
  const { data, error } = await (await database()).from("documents")
    .update({ status: cancelled ? "cancelled" : "in_force" }).eq("id", id).select("id");
  if (error || !data.length) {
    console.error("Status was not changed:", error?.code, error?.message);
    return { done: false };
  }
  revalidatePath("/", "layout");
  return { done: true };
}

export async function deleteDocument(id: number): Promise<{ done: boolean }> {
  if (!(await allowed())) return { done: false };
  const db = await database();
  const files = await db.from("document_files").select("path").eq("document_id", id);
  const { data, error } = files.error ? files : await db.from("documents").delete().eq("id", id).select("id");
  if (error || !data.length) {
    console.error("Document was not deleted:", error?.code, error?.message);
    return { done: false };
  }
  await removeFiles(PLACE_OF.document.bucket, (files.data ?? []).map((x) => x.path));
  revalidatePath("/", "layout");
  return { done: true };
}

export type UserProblem = "lastAdmin" | "failed";

/** The database checks who is asking, and protects the last admin and the admin's own account. */
async function changeUser(name: "set_user_role" | "set_user_status" | "delete_user", values: Record<string, string>): Promise<{ problem?: UserProblem }> {
  const { error } = await (await database()).rpc(name, values);
  if (error) {
    if (error.message.includes("last_admin")) return { problem: "lastAdmin" };
    console.error("User was not changed:", error.code, error.message);
    return { problem: "failed" };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function setRole(userId: string, role: Role) {
  return changeUser("set_user_role", { user_id: userId, new_role: role });
}

export async function setStatus(userId: string, status: Status) {
  return changeUser("set_user_status", { user_id: userId, new_status: status });
}

export async function deleteUser(userId: string) {
  const result = await changeUser("delete_user", { user_id: userId });
  if (!result.problem) await removeFilesOf(userId);
  return result;
}

/** Adds an entry to a list when `id` is null, and edits it otherwise. */
export async function saveEntry(list: ListName, id: string | null, _: EntryFormState, data: FormData): Promise<EntryFormState> {
  if (!(await allowed()) || !isListName(list)) return { problem: "failed" };
  const entry = readEntry(list, data);
  const rows = await loadListRows(list);
  const fields = checkEntry(list, entry, rows.filter((x) => x.id !== id));
  if (fields) return { fields };
  const table = (await database()).from(TABLE_OF[list]);
  const { data: saved, error } = await (id === null ? table.insert({ ...entry, id: newId(entry, rows.map((x) => x.id)) }) : table.update(entry).eq("id", id)).select("id");
  if (error || !saved.length) {
    console.error("Entry was not saved:", error?.code, error?.message);
    return { problem: "failed" };
  }
  revalidatePath("/", "layout");
  return { done: true };
}

/** The database keeps entries that a document or a user still needs. */
export async function deleteEntry(list: ListName, id: string): Promise<{ problem?: "inUse" | "failed" }> {
  if (!(await allowed()) || !isListName(list)) return { problem: "failed" };
  const { data, error } = await (await database()).from(TABLE_OF[list]).delete().eq("id", id).select("id");
  if (error?.code === "23503" || (!error && !data.length)) return { problem: "inUse" };
  if (error) {
    console.error("Entry was not deleted:", error.code, error.message);
    return { problem: "failed" };
  }
  revalidatePath("/", "layout");
  return {};
}
