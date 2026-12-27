"use client";
import { useEffect, useState, type ComponentProps } from "react";
import { copyText } from "@/lib/browser";
import { t } from "@/lib/dictionary";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

export function CopyButton({ lang, getText, children, ...rest }: { lang: Lang; getText: () => string } & ComponentProps<typeof Button>) {
  const [state, setState] = useState<"" | "ok" | "failed">("");
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(""), state === "ok" ? 2000 : 6000);
    return () => clearTimeout(timer);
  }, [state]);
  const d = t(lang);
  return (
    <Button {...rest} onClick={async () => setState((await copyText(getText())) ? "ok" : "failed")}>
      <span aria-live="polite">{state === "ok" ? d.copied : state === "failed" ? d.copyFailed : children}</span>
    </Button>
  );
}
