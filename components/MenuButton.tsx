import { BrandMark } from "./BrandMark";

/** The three coloured bars beside the site name. They open the main list and turn into a cross while it is open. */
export function MenuButton({ label, open, controls, onClick }: { label: string; open: boolean; controls: string; onClick: () => void }) {
  return (
    <button type="button" className="menu-button" aria-label={label} title={label} aria-expanded={open} aria-controls={controls} onClick={onClick}>
      <BrandMark />
    </button>
  );
}
