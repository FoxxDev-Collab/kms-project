import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export default auth((req) => {
  const { nextUrl } = req;
  const isAuth = !!req.auth;
  const isLogin = nextUrl.pathname.startsWith("/login");
  const incomingId = req.headers.get("x-request-id");
  const reqId = incomingId || crypto.randomUUID();

  // Structured log for every request through middleware
  console.debug("middleware:request", {
    path: nextUrl.pathname,
    isAuth,
    userId: req.auth?.user?.id ?? null,
    reqId,
  });

  if (!isAuth && !isLogin) {
    const url = new URL("/login", nextUrl.origin);
    url.searchParams.set("callbackUrl", nextUrl.pathname + nextUrl.search);
    console.info("middleware:redirect_to_login", { path: nextUrl.pathname });
    const res = NextResponse.redirect(url);
    res.headers.set("x-request-id", reqId);
    return res;
  }

  const res = NextResponse.next();
  res.headers.set("x-request-id", reqId);
  return res;
});

export const config = {
  matcher: [
    // Skip Next internals and static files, allow API but protect app routes in general
    "/((?!api|_next|.*\\..*|favicon.ico).*)",
  ],
};
