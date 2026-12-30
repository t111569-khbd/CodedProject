import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

/** Server only. Works as the signed-in user, so the database shows only what that user may see. */
export function connect(cookies: CookieMethodsServer) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY are missing. See README.md.");
  return createServerClient(url, key, {
    cookies,
    // Scripts in the page cannot read the sign-in cookie.
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" },
    global: {
      fetch: (input, init) => {
        // Files need more time than the other requests.
        const time = String(input).startsWith(`${url}/storage/`) ? 60_000 : 10_000;
        return fetch(input, { ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(time) });
      },
    },
  });
}
