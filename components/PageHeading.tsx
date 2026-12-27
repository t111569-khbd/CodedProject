import type { DocType } from "@/lib/types";

export function PageHeading({ title, text, type }: { title: string; text: string; type?: DocType }) {
  return (
    <header className="page-heading" data-type={type}>
      <h1>{title}</h1>
      <p>{text}</p>
    </header>
  );
}
