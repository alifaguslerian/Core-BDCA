import { NextRequest, NextResponse } from "next/server";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getMemberPublicUrl } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  generateMemberQrPngBuffer,
  generateMemberQrSvg,
} from "@/lib/qr";
import { buildZipArchive, type ZipEntryInput } from "@/lib/zip";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rawFormat = (
    request.nextUrl.searchParams.get("format") ?? "svg"
  ).toLowerCase();
  const format: "svg" | "png" = rawFormat === "png" ? "png" : "svg";

  const includeInactive =
    request.nextUrl.searchParams.get("all") === "1";

  const db = getDb();
  const members = await db.query.users.findMany({
    where: includeInactive
      ? eq(users.role, "member")
      : and(
          eq(users.role, "member"),
          inArray(users.status, ["active", "alumni"])
        ),
    orderBy: [asc(users.division), asc(users.fullName)],
    columns: {
      slug: true,
      fullName: true,
      division: true,
      position: true,
      status: true,
    },
  });

  if (members.length === 0) {
    return NextResponse.json(
      { error: "Belum ada anggota untuk diunduh QR-nya." },
      { status: 404 }
    );
  }

  const entries: ZipEntryInput[] = [];
  const manifestLines: string[] = [
    `BDCA CORE — BULK QR CODE EXPORT (${format.toUpperCase()})`,
    `Total Anggota: ${members.length}`,
    `Generated: ${new Date().toISOString()}`,
    "",
    "File | Nama | Divisi | Jabatan | URL QR",
    "-----|------|--------|---------|-------",
  ];

  for (const member of members) {
    const filename = `bdca-qr-${member.slug}.${format}`;
    const data =
      format === "png"
        ? await generateMemberQrPngBuffer(member.slug)
        : await generateMemberQrSvg(member.slug);

    entries.push({
      name: `${format.toUpperCase()}/${filename}`,
      data,
    });

    manifestLines.push(
      `${filename} | ${member.fullName} | ${member.division} | ${member.position} | ${getMemberPublicUrl(member.slug)}`
    );
  }

  entries.push({
    name: "DAFTAR-QR-BDCA.txt",
    data: manifestLines.join("\r\n"),
  });

  const zipBuffer = buildZipArchive(entries);
  const archiveName = `bdca-core-qr-${format}.zip`;

  return new NextResponse(new Uint8Array(zipBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${archiveName}"`,
      "Content-Length": String(zipBuffer.length),
      "Cache-Control": "private, no-store",
    },
  });
}
