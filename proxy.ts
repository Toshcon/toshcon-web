import { auth } from "@/auth";
import { NextResponse } from "next/server";

export const proxy = auth((request) => {
  const path = request.nextUrl.pathname;
  if (path === "/about" || path === "/contact") return NextResponse.next();
  if (path === "/auth" || path.startsWith("/auth/")) return NextResponse.next();
  if (!request.auth?.user?.id || request.auth.error || !request.auth.accessToken) {
    if (path.startsWith("/api/")) return NextResponse.json({ message: "Sign in to continue." }, { status: 401 });
    return NextResponse.redirect(new URL("/auth/signin", request.url));
  }
  return NextResponse.next();
});
export const config = { matcher: ["/((?!api/auth(?:/|$)|_next/|favicon.ico|robots.txt|sitemap.xml).*)"] };
