import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { toEntry, type Entry, type ListRow } from "./library";
import { connect } from "./supabase";
import type { Lang } from "./types";

export type Role = "user" | "admin";
/** Frozen accounts can read only. Suspended accounts cannot sign in. */
export type Status = "active" | "frozen" | "suspended";
/** What admins see about each user. */
export type Member = { id: string; name: string; department: Entry; role: Role; status: Status; picture: string | null };
export type Profile = Member & { email: string; phone: string };

/** One connection for each request, using the visitor's own sign-in. */
export const database = cache(async () => {
  const store = await cookies();
  return connect({
    getAll: () => store.getAll(),
    setAll: (list) => {
      // Pages cannot write cookies. proxy.ts renews the sign-in before a page opens.
      try { for (const { name, value, options } of list) store.set(name, value, options); } catch {}
    },
  });
});

/** Who is signed in. The sign-in token is checked, not only read. */
export const getUser = cache(async () => {
  const { data } = await (await database()).auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email ?? "" } : null;
});

export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;
  const { data, error } = await (await database())
    .from("profiles").select("name, phone, role, status, picture, department:departments(id, name_ar, name_en)").eq("id", user.id)
    .maybeSingle<{ name: string; phone: string; role: Role; status: Status; picture: string | null; department: ListRow }>();
  if (error) throw new Error(`Supabase could not read the profile: ${error.message}`);
  // No profile means that the account was deleted.
  return data && { ...user, name: data.name, phone: data.phone, role: data.role, status: data.status, picture: data.picture, department: toEntry(data.department) };
});

/** Every page of the site calls this first. */
export async function requireProfile(lang: Lang): Promise<Profile> {
  const profile = await getProfile();
  // The sign-in page explains why a suspended account is closed.
  return profile && profile.status !== "suspended" ? profile : redirect(`/${lang}/signin`);
}

export const isAdmin = (profile: Profile | null) => profile?.role === "admin" && profile.status === "active";

/** The admin screens call this first. For everyone else those pages do not exist. */
export async function requireAdmin(lang: Lang): Promise<Profile> {
  const profile = await requireProfile(lang);
  return isAdmin(profile) ? profile : notFound();
}
