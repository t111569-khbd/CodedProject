import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountCard } from "@/components/AccountCard";
import { SignInForm } from "@/components/SignInForm";
import { accountPath, safeNext } from "@/lib/account";
import { t } from "@/lib/dictionary";
import { getProfile } from "@/lib/session";
import { isLang } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/[lang]/signin">): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: t(lang).signIn } : {};
}

export default async function SignInPage({ params, searchParams }: PageProps<"/[lang]/signin">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const next = safeNext((await searchParams).next, lang);
  const profile = await getProfile();
  if (profile && profile.status !== "suspended") redirect(next);
  const d = t(lang);
  return (
    <AccountCard title={d.signIn} text={d.signInText} question={d.noAccount} link={d.signUp} href={accountPath("signup", lang, next)}>
      <SignInForm lang={lang} next={next} suspended={!!profile} />
    </AccountCard>
  );
}
