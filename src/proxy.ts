// since nextjs 16 middleware is called proxy (i got scammed at first)
// https://nextjs.org/docs/app/getting-started/proxy

import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/jwt";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/api/login",
  "/api/register",
  "/api/logout",
  "/api/forgot-password",
  "/api/reset-password",
  "/api/auth/google",
  "/api/auth/google/callback",
];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token
    ? await verifySessionToken(token).catch(() => null)
    : null;

  const requestHeaders = new Headers(request.headers);
  if (session) requestHeaders.set("x-is-authenticated", "1");

  if (!PUBLIC_PATHS.includes(pathname) && !session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { success: false, error: "Neautorizat" },
        { status: 401 },
      );
    }

    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/.*|uploads/.*|svgs/.*).*)",
  ],
};
