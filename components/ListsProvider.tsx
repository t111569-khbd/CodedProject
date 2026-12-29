"use client";
import { createContext, useContext, type ReactNode } from "react";
import { NO_LISTS, type Lists } from "@/lib/library";

const ListsContext = createContext<Lists>(NO_LISTS);

/** Gives every component the job titles and topics that were read from the database. */
export function ListsProvider({ lists, children }: { lists: Lists; children: ReactNode }) {
  return <ListsContext value={lists}>{children}</ListsContext>;
}

export const useLists = () => useContext(ListsContext);
