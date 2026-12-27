import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";

export function SiteFooter({ lang }: { lang: Lang }) {
  const d = t(lang);
  return (
    <footer className="site-footer">
      <div className="wrap"><strong>{d.siteName}</strong><p>{d.sample}</p></div>
    </footer>
  );
}
