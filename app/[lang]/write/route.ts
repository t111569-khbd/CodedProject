import Anthropic from "@anthropic-ai/sdk";
import { readWriteRequest, RULES, toPrompt, type WritePart, type WriteProblem } from "@/lib/draft-request";
import { getProfile } from "@/lib/session";

/** Every answer costs money, so each user gets a number of them per hour. The count starts again when the server restarts. */
const PER_HOUR = 10;
const asked = new Map<string, number[]>();

function mayAsk(user: string): boolean {
  const since = Date.now() - 3_600_000;
  const recent = (asked.get(user) ?? []).filter((x) => x > since);
  if (recent.length >= PER_HOUR) return false;
  asked.set(user, [...recent, Date.now()]);
  return true;
}

const HEADERS = { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" };
const line = (part: WritePart) => `${JSON.stringify(part)}\n`;
const stop = (problem: WriteProblem, status: number) => new Response(line({ problem }), { status, headers: HEADERS });

function problemOf(error: unknown): WriteProblem {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return "notReady";
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) return "busy";
  if (error instanceof Anthropic.APIError) return "failed";
  // The package found no key and no sign-in, so nothing was sent.
  return error instanceof Anthropic.AnthropicError ? "notReady" : "failed";
}

/** Asks Claude to write a new document from one that was read, and passes the words on as they arrive. */
export async function POST(request: Request) {
  const profile = await getProfile();
  if (profile?.status !== "active") return stop("failed", 403);
  const wanted = readWriteRequest(await request.json().catch(() => null));
  if (!wanted) return stop("failed", 400);
  if (wanted === "tooLong") return stop("tooLong", 413);
  if (!mayAsk(profile.id)) return stop("tooMany", 429);

  const control = new AbortController();
  request.signal.addEventListener("abort", () => control.abort());
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(out) {
      const send = (part: WritePart) => { if (!control.signal.aborted) out.enqueue(encoder.encode(line(part))); };
      try {
        const answer = new Anthropic().beta.messages.stream({
          model: "claude-opus-5-6",
          max_tokens: 64000,
          output_config: { effort: "medium" },
          // When a safety check stops the first model, another one answers in the same call.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: RULES,
          messages: [{ role: "user", content: toPrompt(wanted) }],
        }, { signal: control.signal });
        answer.on("text", (text) => send({ text }));
        const { stop_reason } = await answer.finalMessage();
        send(stop_reason === "refusal" ? { problem: "refused" } : stop_reason === "end_turn" ? { done: true } : { problem: "cut" });
      } catch (error) {
        const problem = problemOf(error);
        // The error can hold parts of the document, so only its kind is written down.
        if (!control.signal.aborted) console.error("Claude did not answer:", problem, error instanceof Anthropic.APIError ? error.status : "");
        send({ problem });
      }
      if (!control.signal.aborted) out.close();
    },
    cancel: () => control.abort(),
  });
  return new Response(body, { headers: HEADERS });
}
