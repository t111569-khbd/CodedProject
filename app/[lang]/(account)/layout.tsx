import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { isLang } from "@/lib/types";

/** The frame of the sign-in and sign-up pages. It has no menu, because no other page is open yet. */
export default async function AccountLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <>
      <SiteHeader lang={lang} menu={false} />
      <main id="main" className="wrap">{children}</main>
    </>
  );
}
