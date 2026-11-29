import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  generateMemberQrPngBuffer,
  generateMemberQrSvg,
} from "@/lib/qr";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  const normalizedSlug = slug.trim().toLowerCase();

  const db = getDb();
  const member = await db.query.users.findFirst({
    where: eq(users.slug, normalizedSlug),
    columns: {
      id: true,
      slug: true,
    },
  });

  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  if (session.role !== "admin" && session.sub !== member.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const format = request.nextUrl.searchParams.get("format") ?? "svg";
  const isPreview = request.nextUrl.searchParams.get("preview") === "1";

  if (format === "png") {
    const pngBuffer = await generateMemberQrPngBuffer(member.slug);
    return new NextResponse(new Uint8Array(pngBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": isPreview
          ? `inline; filename="bdca-qr-${member.slug}.png"`
          : `attachment; filename="bdca-qr-${member.slug}.png"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  const svgMarkup = await generateMemberQrSvg(member.slug);
  return new NextResponse(svgMarkup, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Disposition": isPreview
        ? `inline; filename="bdca-qr-${member.slug}.svg"`
        : `attachment; filename="bdca-qr-${member.slug}.svg"`,
      "Cache-Control": "private, no-store",
    },
  });
}
