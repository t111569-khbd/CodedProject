import type { FileKind } from "./files";
import { database } from "./session";

/** Server only. Where each kind of file is kept: its bucket, and the table with the names. */
export const PLACE_OF = {
  document: { bucket: "document-files", table: "document_files" },
  mine: { bucket: "user-files", table: "user_files" },
} as const;

/** The place of each profile picture is in `profiles.picture`. */
export const PICTURES = "profile-pictures";
type Bucket = (typeof PLACE_OF)[FileKind]["bucket"] | typeof PICTURES;

export async function removeFiles(bucket: Bucket, paths: string[]): Promise<boolean> {
  if (!paths.length) return true;
  const { error } = await (await database()).storage.from(bucket).remove(paths);
  if (error) console.error("Files were not removed:", error.message);
  return !error;
}

/** Clears the private files and the picture of an account that was just deleted. */
export async function removeFilesOf(userId: string): Promise<void> {
  const db = await database();
  for (const name of [PLACE_OF.mine.bucket, PICTURES] as const) {
    // The list comes in parts. A part that cannot be removed ends the loop.
    for (let last = ""; ;) {
      const { data, error } = await db.storage.from(name).list(userId, { limit: 1000 });
      if (error) console.error("Files were not listed:", error.message);
      if (error || !data.length || data[0].name === last) break;
      last = data[0].name;
      if (!(await removeFiles(name, data.map((x) => `${userId}/${x.name}`)))) break;
    }
  }
}
