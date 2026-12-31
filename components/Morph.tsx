import { ViewTransition, type ReactNode } from "react";
import { docKey, type Doc } from "@/lib/types";

/** Something that is on two pages under the same name moves from its place on one to its place on the other. */
export function Morph({ name, children }: { name: string; children: ReactNode }) {
  return <ViewTransition name={name} share="morph" default="none">{children}</ViewTransition>;
}

/** The morph name of one part of a document. Only letters, digits, "-" and "_" are safe in it. */
export const docMorph = (part: "plate" | "title", doc: Doc) => `${part}-${docKey(doc).replace(/[^\p{L}\p{N}]/gu, "_")}`;
