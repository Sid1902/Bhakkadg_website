import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, isPrelaunch } from "@/lib/launch";

/**
 * Launch gate: while LAUNCH_AT is in the future, every page is rewritten to the premiere
 * countdown (the URL stays the same). Once the time passes this does nothing.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Files (images, fonts, icons, robots.txt…) always pass through untouched.
  if (FILE_RE.test(pathname)) return NextResponse.next();

  // The countdown page itself: only reachable before launch, or as an explicit demo.
  if (pathname.startsWith("/premiere")) {
    if (!isPrelaunch() && !searchParams.has("demo")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return noStore(NextResponse.next());
  }

  if (!isPrelaunch()) return NextResponse.next();

  // Owner preview: ?preview=<PREVIEW_SECRET> sets a cookie, then the real site is visible.
  const secret = process.env.PREVIEW_SECRET?.trim();
  if (secret) {
    if (searchParams.get("preview") === secret) {
      const clean = request.nextUrl.clone();
      clean.searchParams.delete("preview");
      const res = NextResponse.redirect(clean);
      res.cookies.set(PREVIEW_COOKIE, secret, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return noStore(res);
    }
    if (request.cookies.get(PREVIEW_COOKIE)?.value === secret) {
      return noStore(NextResponse.next());
    }
  }

  const res = NextResponse.rewrite(new URL("/premiere", request.url));
  res.headers.set("X-Robots-Tag", "noindex");
  return noStore(res);
}

/** Never let a browser or the CDN keep a copy of a pre-launch response. */
function noStore(res: NextResponse) {
  res.headers.set("Cache-Control", "no-store, max-age=0");
  return res;
}

const FILE_RE = /\.[a-z0-9]+$/i;

export const config = {
  // Pages only: skip API routes, Next internals and Vercel's own endpoints such as
  // analytics (/_vercel/insights). Files are skipped above.
  matcher: ["/((?!api/|_next/static|_next/image|_vercel|favicon.ico).*)"],
};
