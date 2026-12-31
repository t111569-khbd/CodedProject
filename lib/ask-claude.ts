import type { WritePart, WriteProblem, WriteRequest } from "./draft-request";
import type { Lang } from "./types";

/** Sends the request and gives the whole answer so far each time more of it arrives. */
export async function askClaude(lang: Lang, request: WriteRequest, onText: (answer: string) => void, signal: AbortSignal): Promise<WriteProblem | undefined> {
  const response = await fetch(`/${lang}/write`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request), signal });
  // A signed-out visitor is sent to the sign-in page, which is not an answer.
  if (!response.body || !response.headers.get("Content-Type")?.startsWith("application/x-ndjson")) return "failed";
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let answer = "";
  let waiting = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return "failed";
    const lines = (waiting + value).split("\n");
    waiting = lines.pop()!;
    for (const line of lines) {
      const part: WritePart = JSON.parse(line);
      if ("problem" in part) return part.problem;
      if ("done" in part) return undefined;
      answer += part.text;
      onText(answer);
    }
  }
}
