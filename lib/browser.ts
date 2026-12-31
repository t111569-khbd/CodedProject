export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function downloadFile(name: string, content: string | Blob, mime?: string) {
  const url = URL.createObjectURL(content instanceof Blob ? content : new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Print one area only. The matching print rules are in globals.css. */
export function printArea(area: "document" | "rewrite" | "results") {
  document.body.dataset.print = area;
  window.addEventListener("afterprint", () => delete document.body.dataset.print, { once: true });
  window.print();
}
