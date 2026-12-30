import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ManageHeading } from "@/components/ManageHeading";
import { ManageUsers } from "@/components/ManageUsers";
import { loadUsers } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireAdmin } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/manage/users">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).managed.users } : {};
}

export default async function UsersPage({ params }: PageProps<"/[lang]/manage/users">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const me = await requireAdmin(lang);
  return (
    <>
      <ManageHeading lang={lang} current="users" />
      <ManageUsers lang={lang} users={await loadUsers()} me={me.id} />
    </>
  );
}
