import { NextResponse, type NextRequest } from "next/server";
import { accountPath } from "@/lib/account";
import { connect } from "@/lib/supabase";
import type { Lang } from "@/lib/types";

/** Sends addresses without a language to the user's last choice, and signed-out visitors to the sign-in page. */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const found = /^\/(ar|en)(\/.*)?$/.exec(pathname);
  if (!found) {
    const url = request.nextUrl.clone();
    url.pathname = `/${request.cookies.get("lang")?.value === "en" ? "en" : "ar"}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  let response = NextResponse.next({ request });
  const db = connect({
    getAll: () => request.cookies.getAll(),
    setAll: (list, headers) => {
      // The page being opened and the browser both need the renewed sign-in.
      for (const { name, value } of list) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of list) response.cookies.set(name, value, options);
      for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
    },
  });
  const { data } = await db.auth.getClaims();
  if (data || /^\/sign(in|up)\/?$/.test(found[2] ?? "")) return response;

  const away = NextResponse.redirect(new URL(accountPath("signin", found[1] as Lang, pathname + search), request.url));
  for (const cookie of response.cookies.getAll()) away.cookies.set(cookie);
  away.headers.set("Cache-Control", "private, no-store");
  return away;
}

export const config = { matcher: ["/((?!_next|samples|.*\\.[a-z0-9]+$).*)"] };
