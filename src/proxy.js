import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";


export function proxy(request) {
  if (getSessionCookie(request)) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const url = new URL("/signin", request.url);
  url.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/menu/:id", "/payment/:path*", "/onboarding"],
};