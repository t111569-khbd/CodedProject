"use client";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/Button";
import { t } from "@/lib/dictionary";

/** Shown when the documents cannot be read from the database. */
export default function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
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
