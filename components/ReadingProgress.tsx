import { t } from "@/lib/dictionary";
import type { Progress } from "@/lib/pdf";
import type { Lang } from "@/lib/types";
import { Button } from "./Button";

export function ReadingProgress({ lang, progress, onCancel }: { lang: Lang; progress: Progress; onCancel: () => void }) {
  const d = t(lang);
  const { page, total, scan } = progress;
  const scanning = scan !== undefined;
  const label = scanning ? d.readingScan(page, total) : d.reading(page, total);
  return (
    <div className="drop">
      <p role="status">{label}</p>
      <progress aria-label={label} max={total || 1} value={total ? page - 1 + (scan ?? 0) : undefined} />
      {scanning && <p className="field-hint">{d.scanSlow}</p>}
      <Button look="line" onClick={onCancel}>{d.cancel}</Button>
    </div>
  );
}
