import { notFound } from "next/navigation";
import { database } from "@/lib/session";
import { PICTURES } from "@/lib/storage";

/** Shows a profile picture. Supabase gives it only to its owner and to admins. A new picture gets a new address. */
export async function GET(_: Request, { params }: RouteContext<"/[lang]/picture/[user]/[file]">) {
  const { user, file } = await params;
  if (![user, file].every((x) => /^[0-9a-f-]{36}$/.test(x))) notFound();
  // Supabase may keep a copy of a deleted picture for a while. A new address each time always asks for the real one.
  const { data } = await (await database()).storage.from(PICTURES).download(`${user}/${file}`, { cacheNonce: crypto.randomUUID() });
  if (!data) notFound();
  return new Response(data, { headers: { "Content-Type": data.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400, immutable" } });
}
