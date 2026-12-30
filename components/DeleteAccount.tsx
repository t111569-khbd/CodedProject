"use client";
import { deleteAccount } from "@/lib/actions";
import { t } from "@/lib/dictionary";
import { forgetDocs } from "@/lib/saved";
import type { Lang } from "@/lib/types";
import { ConfirmButton } from "./ConfirmButton";

/** Asks first, then deletes the account and the documents it kept in this browser. */
export function DeleteAccount({ lang, id }: { lang: Lang; id: string }) {
  const d = t(lang);
  async function run() {
    const { problem } = await deleteAccount();
    if (problem) return problem === "lastAdmin" ? d.lastAdminDelete : d.deleteFailed;
    forgetDocs(id);
    window.location.replace(`/${lang}/signin`);
  }
  return <ConfirmButton lang={lang} look="danger" label={d.deleteAccount} title={d.deleteTitle} text={d.deleteText} confirm={d.deleteConfirm} run={run} />;
}
