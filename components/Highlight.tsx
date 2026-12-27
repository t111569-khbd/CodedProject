import { markMatches } from "@/lib/search";

export function Highlight({ text, q }: { text: string; q: string }) {
  return <>{markMatches(text, q).map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : p.text))}</>;
}
