import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileCard } from "@/components/ProfileCard";
import { ProfileHeading } from "@/components/ProfileHeading";
import { loadDepartments } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { requireProfile } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/profile">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).profile } : {};
}

export default async function ProfilePage({ params }: PageProps<"/[lang]/profile">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const profile = await requireProfile(lang);
  return (
    <>
      <ProfileHeading lang={lang} profile={profile} />
      <ProfileCard lang={lang} profile={profile} departments={await loadDepartments()} />
    </>
  );
}
