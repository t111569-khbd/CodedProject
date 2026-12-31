import Link from "next/link";
import type { ReactNode } from "react";
import { Morph } from "./Morph";

/** The frame around the sign-in and sign-up forms, with a link to the other one. */
export function AccountCard({ title, text, question, link, href, children }: {
  title: string; text: string; question: string; link: string; href: string; children: ReactNode;
}) {
  return (
    <Morph name="account-card">
      <section className="account">
        <h1>{title}</h1>
        <p className="account-text">{text}</p>
        {children}
        <p className="account-other">{question} <Link href={href}>{link}</Link></p>
      </section>
    </Morph>
  );
}
