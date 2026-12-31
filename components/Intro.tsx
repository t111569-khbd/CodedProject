"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { BrandMark } from "./BrandMark";
import { Button } from "./Button";

const SHOWN_FOR = 3000;
const never = () => () => {};

/**
 * The opening frame. Its name and mark then move into the header. A click or any key skips it.
 * It plays whenever the sign-in page opens, and when the site is opened or refreshed on the home page, but not on links to the home page.
 */
export function Intro({ lang }: { lang: Lang }) {
  const d = t(lang);
  const path = usePathname();
  // True only while a page that came from the server starts up, so false after a link.
  const opening = useSyncExternalStore(never, () => false, () => true);
  const [shown, setShown] = useState(path === `/${lang}/signin` || (opening && path === `/${lang}`));
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shown) return;
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      const hide = () => flushSync(() => setShown(false));
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return hide();
      const root = document.documentElement;
      root.classList.add("intro-leaving");
      const move = document.startViewTransition(hide);
      // A skipped animation is not a problem: the page is already there.
      move.ready.catch(() => {});
      move.finished.finally(() => root.classList.remove("intro-leaving"));
    };
    // The frame is on screen before this code runs, so take off the time that has already passed.
    const passed = Number(frame.current?.getAnimations()[0]?.currentTime ?? 0);
    const timer = setTimeout(close, Math.max(0, SHOWN_FOR - passed));
    const element = frame.current;
    element?.addEventListener("click", close);
    window.addEventListener("keydown", close);
    return () => {
      closed = true;
      clearTimeout(timer);
      element?.removeEventListener("click", close);
      window.removeEventListener("keydown", close);
    };
  }, [shown]);

  if (!shown) return null;
  return (
    <div ref={frame} className="intro">
      <div className="intro-body">
        <BrandMark />
        <p className="intro-name">{d.siteName}</p>
        <p className="intro-private">{d.introPrivate}</p>
        <p className="intro-text">{d.introText}</p>
      </div>
      <Button look="quiet" className="intro-skip">{d.introSkip}</Button>
    </div>
  );
}
