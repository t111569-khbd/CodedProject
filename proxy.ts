import { NextResponse, type NextRequest } from "next/server";

/** Send addresses without a language to the user's last choice. Arabic is the default. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (/^\/(ar|en)(\/|$)/.test(pathname)) return;
  const url = request.nextUrl.clone();
  url.pathname = `/${request.cookies.get("lang")?.value === "en" ? "en" : "ar"}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next|samples|.*\\.[a-z0-9]+$).*)"] };
