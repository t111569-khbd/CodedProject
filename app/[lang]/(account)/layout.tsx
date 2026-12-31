import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Intro } from "@/components/Intro";
import { PageTransition } from "@/components/PageTransition";
import { SiteHeader } from "@/components/SiteHeader";
import { NO_INTRO } from "@/lib/intro";
import { isLang } from "@/lib/types";

/** The frame of the sign-in and sign-up pages. It has no menu, because no other page is open yet. */
export default async function AccountLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <>
      <Intro lang={lang} off={(await cookies()).has(NO_INTRO)} />
      <SiteHeader lang={lang} menu={false} />
      <main id="main" className="wrap"><PageTransition>{children}</PageTransition></main>
    </>
  );
}
