import type { DocType } from "@/lib/types";
import { Morph } from "./Morph";

export function PageHeading({ title, text, type }: { title: string; text: string; type?: DocType }) {
  const heading = (
    <header className="page-heading" data-type={type}>
      {type ? <h1>{title}</h1> : <Morph name="page-title"><h1>{title}</h1></Morph>}
      <p>{text}</p>
    </header>
  );
  // The coloured door on the home page turns into this heading.
  return type ? <Morph name={`section-${type}`}>{heading}</Morph> : heading;
}
