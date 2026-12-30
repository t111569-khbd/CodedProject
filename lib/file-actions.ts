"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { checkFile, checkPicture, cleanName, extensionOf, FILE_TYPES, isFileKind, matchesType, type FileKind, type FileProblem } from "./files";
import { database, getProfile, isAdmin } from "./session";
import { PICTURES, PLACE_OF, removeFiles } from "./storage";

/** The database checks this again. */
async function owner(kind: FileKind) {
  const profile = await getProfile();
  return kind === "document" ? (isAdmin(profile) ? profile : null) : profile?.status === "active" ? profile : null;
}

/** Adds a file to a document, or to the user's own files when `documentId` is null. */
export async function addFile(documentId: number | null, data: FormData): Promise<{ problem?: FileProblem }> {
  const kind: FileKind = documentId === null ? "mine" : "document";
  const profile = await owner(kind);
  const file = data.get("file");
  if (!profile || !(file instanceof File) || (documentId !== null && !Number.isSafeInteger(documentId))) return { problem: "failed" };
  const problem = checkFile(file);
  if (problem) return { problem };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesType(file.name, bytes)) return { problem: "content" };

  const type = extensionOf(file.name);
  // Names in the bucket are random, because Supabase does not accept Arabic letters there.
  const path = `${documentId ?? profile.id}/${randomUUID()}.${type}`;
  const db = await database();
  const sent = await db.storage.from(PLACE_OF[kind].bucket).upload(path, bytes, { contentType: FILE_TYPES[type] });
  if (sent.error) {
    console.error("File was not stored:", sent.error.message);
    return { problem: "failed" };
  }
  const { error } = await db.from(PLACE_OF[kind].table)
    .insert({ path, name: cleanName(file.name), size: file.size, ...(documentId !== null && { document_id: documentId }) });
  if (error) {
    console.error("File was not saved:", error.code, error.message);
    await removeFiles(PLACE_OF[kind].bucket, [path]);
    return { problem: "failed" };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function deleteFile(kind: FileKind, id: number): Promise<{ done: boolean }> {
  if (!isFileKind(kind) || !(await owner(kind))) return { done: false };
  const { data, error } = await (await database()).from(PLACE_OF[kind].table).delete().eq("id", id).select("path");
  if (error || !data.length) {
    console.error("File was not deleted:", error?.code, error?.message);
    return { done: false };
  }
  await removeFiles(PLACE_OF[kind].bucket, data.map((x) => x.path));
  revalidatePath("/", "layout");
  return { done: true };
}

/** Points the profile to a new picture, or to none, and removes the old file. */
async function setPicture(user: { id: string; picture: string | null }, picture: string | null): Promise<{ problem?: FileProblem }> {
  const { data, error } = await (await database()).from("profiles").update({ picture }).eq("id", user.id).select("id");
  if (error || !data.length) {
    console.error("Picture was not changed:", error?.code, error?.message);
    if (picture) await removeFiles(PICTURES, [picture]);
    return { problem: "failed" };
  }
  if (user.picture) await removeFiles(PICTURES, [user.picture]);
  // The picture is also in the header of every page.
  revalidatePath("/", "layout");
  return {};
}

export async function savePicture(data: FormData): Promise<{ problem?: FileProblem }> {
  const profile = await owner("mine");
  const file = data.get("file");
  if (!profile || !(file instanceof File)) return { problem: "failed" };
  const problem = checkPicture(file);
  if (problem) return { problem };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesType(file.name, bytes)) return { problem: "content" };
  const path = `${profile.id}/${randomUUID()}`;
  const { error } = await (await database()).storage.from(PICTURES).upload(path, bytes, { contentType: FILE_TYPES[extensionOf(file.name)] });
  if (error) {
    console.error("Picture was not stored:", error.message);
    return { problem: "failed" };
  }
  return setPicture(profile, path);
}

export async function removePicture(): Promise<{ problem?: FileProblem }> {
  const profile = await owner("mine");
  return profile ? setPicture(profile, null) : { problem: "failed" };
}
