"use client";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { claimOldDocs } from "@/lib/saved";

const AccountContext = createContext("");

/** Tells the components which account is open, so each one sees only its own added documents. */
export function AccountProvider({ id, children }: { id: string; children: ReactNode }) {
  useEffect(() => { if (id) claimOldDocs(id); }, [id]);
  return <AccountContext value={id}>{children}</AccountContext>;
}

export const useAccountId = () => useContext(AccountContext);
