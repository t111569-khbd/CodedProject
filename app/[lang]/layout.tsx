import type { Metadata } from "next";
import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { ListsProvider } from "@/components/ListsProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { loadLists } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { NO_LISTS } from "@/lib/library";
import { isLang, LANGS } from "@/lib/types";
import "../globals.css";

const display = Alexandria({ subsets: ["arabic", "latin"], variable: "--font-display" });
const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-body" });

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const d = t(lang);
  return { title: { default: d.siteName, template: `%s | ${d.siteName}` }, description: d.homeText };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t(lang);
  // Pages that need the database show their own message. The frame of the site stays up without it.
  const lists = await loadLists().catch(() => NO_LISTS);
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip-link" href="#main">{d.skip}</a>
        <SiteHeader lang={lang} />
        <main id="main" className="wrap"><ListsProvider lists={lists}>{children}</ListsProvider></main>
        <SiteFooter lang={lang} />
      </body>
    </html>
  );
}
