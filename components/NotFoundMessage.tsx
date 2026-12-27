"use client";
import { useParams } from "next/navigation";
import { t } from "@/lib/dictionary";
import { ButtonLink } from "./Button";

export function NotFoundMessage() {
  const lang = useParams().lang === "en" ? "en" : "ar";
  const d = t(lang);
  return (
    <section className="empty">
      <h1>{d.missingTitle}</h1>
      <p>{d.missingText}</p>
      <ButtonLink href={`/${lang}`}>{d.goHome}</ButtonLink>
    </section>
  );
}
