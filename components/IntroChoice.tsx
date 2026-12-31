"use client";
import { setNoIntro } from "@/lib/intro";

/** A checkbox for the opening frame. Ticking it either hides the frame from now on or, with `shows`, brings it back. */
export function IntroChoice({ label, shows = false, ticked = false }: { label: string; shows?: boolean; ticked?: boolean }) {
  return (
    <label className="check intro-choice">
      <input type="checkbox" defaultChecked={ticked} onChange={(e) => setNoIntro(e.target.checked !== shows)} />
      {label}
    </label>
  );
}
