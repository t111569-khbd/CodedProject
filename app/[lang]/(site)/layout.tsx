import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AccountProvider } from "@/components/AccountProvider";
import { Intro } from "@/components/Intro";
import { ListsProvider } from "@/components/ListsProvider";
import { PageTransition } from "@/components/PageTransition";
import { SiteHeader } from "@/components/SiteHeader";
import { loadLists } from "@/lib/db";
import { t } from "@/lib/dictionary";
import { NO_INTRO } from "@/lib/intro";
import { NO_LISTS } from "@/lib/library";
import { getProfile, getUser, isAdmin } from "@/lib/session";
import { isLang } from "@/lib/types";

/** The frame of every page that needs a signed-in user. Each page checks the user itself. */
export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  // Pages that need the database show their own message. The frame of the site stays up without it.
  const [user, profile, lists] = await Promise.all([getUser(), getProfile().catch(() => null), loadLists().catch(() => NO_LISTS)]);
  return (
    <AccountProvider id={user?.id ?? ""}>
      <Intro lang={lang} off={(await cookies()).has(NO_INTRO)} />
      <SiteHeader lang={lang} userName={profile?.name} picture={profile?.picture} admin={isAdmin(profile)} />
      <main id="main" className="wrap">
        {profile?.status === "frozen" && <p className="note note-warn no-print">{t(lang).frozenNote}</p>}
        <ListsProvider lists={lists}><PageTransition>{children}</PageTransition></ListsProvider>
      </main>
    </AccountProvider>
  );
}
