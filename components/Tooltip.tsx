import type { ReactNode } from "react";

/** A short explanation for the button inside it, shown on hover and keyboard focus. The button points to `id` with aria-describedby. */
export function Tooltip({ id, text, children }: { id: string; text: string; children: ReactNode }) {
  return (
    <span className="tip-box">
      {children}
      <span id={id} role="tooltip" className="tip">{text}</span>
    </span>
  );
}
