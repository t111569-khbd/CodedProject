import { notFound, redirect } from "next/navigation";
import { isFileKind } from "@/lib/files";
import { database } from "@/lib/session";
import { PLACE_OF } from "@/lib/storage";

/** Downloads a stored file. The database finds it only for those who may open it, and the link works for one minute. */
export async function GET(_: Request, { params }: RouteContext<"/[lang]/files/[kind]/[id]">) {
  const { kind, id } = await params;
  if (!isFileKind(kind) || !/^\d{1,15}$/.test(id)) notFound();
  const db = await database();
  const { bucket, table } = PLACE_OF[kind];
  const { data: file } = await db.from(table).select("path, name").eq("id", id).maybeSingle();
  if (!file) notFound();
  const { data: link, error } = await db.storage.from(bucket).createSignedUrl(file.path, 60, { download: file.name });
  if (error) {
    console.error("File was not opened:", error.message);
    notFound();
  }
  redirect(link.signedUrl);
}
