"use client";
import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

/** Fades the old page out and the new one in. The parts inside `Morph` move between the two. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition key={usePathname()} enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
