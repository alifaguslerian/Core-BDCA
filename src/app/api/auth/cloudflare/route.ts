import { NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { setSessionCookie } from "@/lib/auth";
import {
  CF_ACCESS_COOKIE,
  CF_ACCESS_HEADER,
  extractCloudflareAccessToken,
  isCloudflareAccessEnabled,
  verifyCloudflareAccessToken,
} from "@/lib/cloudflare-access";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveSafeDestination(
  rawNext: string | null,
  role: "admin" | "member"
): string {
  const defaultDest = role === "admin" ? "/admin" : "/dashboard";
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return defaultDest;
  }
  if (rawNext.startsWith("/admin")) {
    return role === "admin" ? rawNext : "/dashboard";
  }
  if (rawNext.startsWith("/dashboard")) {
    return rawNext;
  }
  return defaultDest;
}

export async function GET(request: NextRequest) {
  if (!isCloudflareAccessEnabled()) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const token = extractCloudflareAccessToken(
    request.headers.get(CF_ACCESS_HEADER),
    request.cookies.get(CF_ACCESS_COOKIE)?.value
  );

  if (!token) {
    return NextResponse.redirect(
      new URL("/login?cf_error=missing_token", request.url)
    );
  }

  const identity = await verifyCloudflareAccessToken(token);
  if (!identity) {
    return NextResponse.redirect(
      new URL("/login?cf_error=invalid_token", request.url)
    );
  }

  const db = getDb();
  const user = await db.query.users.findFirst({
    where: sql`lower(${users.email}) = ${identity.email}`,
    columns: {
      id: true,
      email: true,
      role: true,
      slug: true,
      status: true,
    },
  });

  if (!user) {
    const errorUrl = new URL("/login", request.url);
    errorUrl.searchParams.set("cf_error", "not_registered");
    errorUrl.searchParams.set("email", identity.email);
    return NextResponse.redirect(errorUrl);
  }

  if (user.role === "member" && user.status === "inactive") {
    return NextResponse.redirect(
      new URL("/login?cf_error=inactive", request.url)
    );
  }

  await setSessionCookie({
    sub: user.id,
    email: user.email,
    role: user.role,
    slug: user.slug,
  });

  const destination = resolveSafeDestination(
    request.nextUrl.searchParams.get("next"),
    user.role
  );

  return NextResponse.redirect(new URL(destination, request.url));
}
