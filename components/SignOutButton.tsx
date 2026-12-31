"use client";
import { useTransition } from "react";
import { signOut } from "@/lib/actions";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

/** Signs out on this device and opens the sign-in page. */
export function SignOutButton({ lang }: { lang: Lang }) {
  const d = t(lang);
  const [leaving, leave] = useTransition();
  return <Button look="line" className="sign-out" disabled={leaving} onClick={() => leave(() => signOut(lang))}>{leaving ? d.sending : d.signOut}</Button>;
}
