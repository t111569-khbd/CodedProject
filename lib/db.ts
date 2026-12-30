import { cache } from "react";
import type { StoredFile } from "./files";
import { toDocs, toEntry, toTopic, type DocRow, type Entry, type ListRow, type Lists } from "./library";
import { TABLE_OF, type ListName } from "./list-form";
import { database, getUser, type Member, type Role, type Status } from "./session";
import type { Doc } from "./types";

/** Rows asked for at a time. Supabase returns at most 1000. */
const PAGE = 1000;

/** Server only. Reads as the signed-in user, so changes made in Supabase appear at once. */
async function readTable<T>(table: "documents" | "topics" | "job_titles" | "departments" | "document_files"): Promise<T[]> {
  const db = await database();
  const rows: T[] = [];
  for (;;) {
    const { data, error } = await db.from(table).select("*").order("id").range(rows.length, rows.length + PAGE - 1).returns<T[]>();
    if (error) throw new Error(`Supabase could not read ${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

/** Signed-out visitors get nothing. The page then sends them to sign in. */
const readForUser = async <T>(table: "documents" | "topics" | "job_titles") => ((await getUser()) ? readTable<T>(table) : []);

/** Documents as they are stored, for the admin form. */
export const loadDocRows = cache(() => readForUser<DocRow>("documents"));

export const loadDocs = cache(async (): Promise<Doc[]> => toDocs(await loadDocRows()));

export const loadLists = cache(async (): Promise<Lists> => {
  const [jobs, topics] = await Promise.all([readForUser<ListRow>("job_titles"), readForUser<ListRow>("topics")]);
  return { jobs: jobs.map(toEntry), topics: topics.map(toTopic) };
});

/** Open to everyone, because the sign-up form needs it. */
export const loadDepartments = cache(async (): Promise<Entry[]> => (await readTable<ListRow>("departments")).map(toEntry));

/** A list as it is stored, for the admin screens. */
export const loadListRows = (list: ListName) => readTable<ListRow>(TABLE_OF[list]);

const FILE_COLUMNS = "id, name, size, path, created_at";

export async function loadDocumentFiles(documentId: number): Promise<StoredFile[]> {
  const { data, error } = await (await database()).from("document_files").select(FILE_COLUMNS).eq("document_id", documentId).order("id");
  if (error) throw new Error(`Supabase could not read the document files: ${error.message}`);
  return data;
}

/** The ids of documents that have files, repeated once for each file. */
export const loadDocsWithFiles = async () => (await readTable<{ document_id: number }>("document_files")).map((x) => x.document_id);

/** The user's own files, newest first. The database hides everyone else's. */
export async function loadMyFiles(): Promise<StoredFile[]> {
  const { data, error } = await (await database()).from("user_files").select(FILE_COLUMNS).order("id", { ascending: false });
  if (error) throw new Error(`Supabase could not read the user's files: ${error.message}`);
  return data;
}

/** Admins only. The database refuses anyone else. */
export async function loadUsers(): Promise<Member[]> {
  const db = await database();
  const [{ data, error }, departments] = await Promise.all([db.rpc("list_users"), loadDepartments()]);
  if (error) throw new Error(`Supabase could not list the users: ${error.message}`);
  return (data as { id: string; name: string; department_id: string; role: Role; status: Status; picture: string | null }[]).map((x) => ({
    id: x.id, name: x.name, role: x.role, status: x.status, picture: x.picture, department: departments.find((y) => y.id === x.department_id)!,
  }));
}
