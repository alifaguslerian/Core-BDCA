import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { and, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { isReservedSlug } from "@/lib/validation";

export const runtime = "nodejs";
export const revalidate = 3600;
export const alt = "BDCA Core Member Profile";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BD";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function getShortDivisionLabel(division: string): string {
  const normalized = division.trim().toLowerCase();
  if (normalized === "software development") return "Software Dev";
  if (normalized.startsWith("education & research")) return "Edu & Research";
  if (normalized === "creative & branding") return "Creative";
  if (normalized.startsWith("public relations")) return "Public Relations";
  return division.trim();
}

let cachedLogoDataUrl: string | null = null;
async function getLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;
  try {
    const filePath = path.join(process.cwd(), "public", "logo-mark.jpg");
    const buffer = await readFile(filePath);
    cachedLogoDataUrl = `data:image/jpeg;base64,${buffer.toString("base64")}`;
    return cachedLogoDataUrl;
  } catch {
    return null;
  }
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.trim().toLowerCase();
  const logoDataUrl = await getLogoDataUrl();

  let displayName = "Bina Darma Cyber Army";
  let position = "Core Member Hub";
  let division = "BDCA Core";
  let bio: string | null =
    "Direktori resmi dan profil digital anggota inti Bina Darma Cyber Army.";
  let statusLabel = "Official Core Member";
  let displaySlug = "core.bidarcyberarmy.org";

  if (slug && !isReservedSlug(slug) && isDatabaseConfigured()) {
    const db = getDb();
    const member = await db.query.users.findFirst({
      where: and(eq(users.slug, slug), eq(users.role, "member")),
      columns: {
        slug: true,
        fullName: true,
        displayName: true,
        division: true,
        position: true,
        status: true,
        bio: true,
      },
    });

    if (member && member.status !== "inactive") {
      displayName = member.displayName || member.fullName;
      position = member.position;
      division = getShortDivisionLabel(member.division);
      bio = member.bio;
      statusLabel =
        member.status === "alumni"
          ? "Alumni Core Member"
          : "Official Core Member";
      displaySlug = `core.bidarcyberarmy.org/${member.slug}`;
    }
  }

  const initials = getInitials(displayName);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #0c1d3e 0%, #13397a 56%, #07648a 100%)",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          color: "#ffffff",
        }}
      >
        {/* Top Brand Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt="BDCA"
                width={58}
                height={58}
                style={{
                  borderRadius: "999px",
                  background: "#ffffff",
                  padding: "4px",
                  objectFit: "contain",
                }}
              />
            ) : null}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#ffffff",
                }}
              >
                BINA DARMA CYBER ARMY
              </span>
              <span
                style={{
                  fontSize: "16px",
                  color: "#bae6fd",
                  marginTop: "2px",
                }}
              >
                {statusLabel}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 24px",
              borderRadius: "999px",
              background: "rgba(255,255,255,0.16)",
              border: "1.5px solid rgba(255,255,255,0.3)",
              fontSize: "20px",
              fontWeight: 700,
              color: "#ffffff",
            }}
          >
            {division}
          </div>
        </div>

        {/* Center Member Identity */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "40px",
            background: "#ffffff",
            color: "#101b31",
            borderRadius: "28px",
            padding: "44px 48px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
          }}
        >
          <div
            style={{
              width: "136px",
              height: "136px",
              borderRadius: "999px",
              background: "#edf4ff",
              border: "4px solid #bfd6f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "48px",
              fontWeight: 800,
              color: "#164fc2",
              flexShrink: 0,
            }}
          >
            {initials}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
            }}
          >
            <span
              style={{
                fontSize: "52px",
                fontWeight: 800,
                lineHeight: 1.08,
                color: "#101b31",
              }}
            >
              {displayName}
            </span>
            <span
              style={{
                fontSize: "26px",
                fontWeight: 700,
                color: "#164fc2",
                marginTop: "10px",
              }}
            >
              {position}
            </span>
            {bio ? (
              <span
                style={{
                  fontSize: "20px",
                  lineHeight: 1.45,
                  color: "#475569",
                  marginTop: "14px",
                }}
              >
                {bio.length > 110 ? `${bio.slice(0, 110)}…` : bio}
              </span>
            ) : null}
          </div>
        </div>

        {/* Bottom URL Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#cbd5e1",
          }}
        >
          <span>{displaySlug}</span>
          <span style={{ color: "#7dd3fc", fontWeight: 700 }}>
            bidarcyberarmy.org
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
