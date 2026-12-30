"use client";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { t } from "@/lib/dictionary";
import { Button } from "./Button";

/** Shown when the documents cannot be read from the database. */
export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  const d = t(useParams().lang === "en" ? "en" : "ar");
  useEffect(() => console.error(error), [error]);
  return (
    <section className="empty" role="alert">
      <h1>{d.loadFailed}</h1>
      <p>{d.loadFailedText}</p>
      <Button onClick={() => retry()}>{d.tryAgain}</Button>
    </section>
  );
}
