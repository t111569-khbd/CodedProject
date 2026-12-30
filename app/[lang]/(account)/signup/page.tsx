import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountCard } from "@/components/AccountCard";
import { SignUpForm } from "@/components/SignUpForm";
import { accountPath, safeNext } from "@/lib/account";
import { loadDepartments } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { getProfile } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/signup">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).signUp } : {};
}

export default async function SignUpPage({ params, searchParams }: PageProps<"/[lang]/signup">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const next = safeNext((await searchParams).next, lang);
  const profile = await getProfile();
  if (profile) redirect(profile.status === "suspended" ? `/${lang}/signin` : next);
  const d = t(lang);
  return (
    <AccountCard title={d.signUp} text={d.signUpText} question={d.haveAccount} link={d.signIn} href={accountPath("signin", lang, next)}>
      <p className="note">{d.madeUpNote}</p>
      <SignUpForm lang={lang} next={next} departments={await loadDepartments()} />
    </AccountCard>
  );
}
