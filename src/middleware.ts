import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "./lib/session";

const CF_ACCESS_HEADER = "cf-access-jwt-assertion";
const CF_ACCESS_COOKIE = "CF_Authorization";

function hasCloudflareAccessSso(request: NextRequest): boolean {
  const isConfigured = Boolean(
    process.env.CLOUDFLARE_ACCESS_TEAM_DOMAIN?.trim() &&
      process.env.CLOUDFLARE_ACCESS_AUD?.trim()
  );
  if (!isConfigured) return false;
  return Boolean(
    request.headers.get(CF_ACCESS_HEADER) ||
      request.cookies.get(CF_ACCESS_COOKIE)?.value
  );
}

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (pathname.startsWith("/admin")) {
    if (!session) {
      if (hasCloudflareAccessSso(request)) {
        const ssoUrl = new URL("/api/auth/cloudflare", request.url);
        ssoUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(ssoUrl);
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (session.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    if (!session) {
      if (hasCloudflareAccessSso(request)) {
        const ssoUrl = new URL("/api/auth/cloudflare", request.url);
        ssoUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(ssoUrl);
      }
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (session) {
      const destination = session.role === "admin" ? "/admin" : "/dashboard";
      return NextResponse.redirect(new URL(destination, request.url));
    }
    if (!searchParams.has("cf_error") && hasCloudflareAccessSso(request)) {
      const ssoUrl = new URL("/api/auth/cloudflare", request.url);
      const nextParam = searchParams.get("next");
      if (nextParam) {
        ssoUrl.searchParams.set("next", nextParam);
      }
      return NextResponse.redirect(ssoUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/login"],
};
