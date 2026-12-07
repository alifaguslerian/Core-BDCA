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
  let badgeTag = "CORE";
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
      badgeTag = member.status === "alumni" ? "ALUMNI" : "CORE";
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
            "linear-gradient(135deg, #061024 0%, #0A2352 52%, #0A4D68 100%)",
          padding: "46px 56px",
          fontFamily: "sans-serif",
          color: "#ffffff",
          position: "relative",
        }}
      >
        {/* Top Brand Bar (matches Obsidian Midnight Sapphire header) */}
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
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "60px",
                  height: "60px",
                  borderRadius: "16px",
                  background: "#ffffff",
                  padding: "5px",
                  boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
                }}
              >
                <img
                  src={logoDataUrl}
                  alt="BDCA"
                  width={50}
                  height={50}
                  style={{
                    borderRadius: "11px",
                    objectFit: "contain",
                  }}
                />
              </div>
            ) : null}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#f8fafc",
                }}
              >
                BINA DARMA CYBER ARMY
              </span>
              <span
                style={{
                  fontSize: "16px",
                  color: "#93c5fd",
                  marginTop: "3px",
                  fontWeight: 600,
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
              gap: "10px",
              padding: "10px 22px",
              borderRadius: "999px",
              background: "rgba(6, 16, 36, 0.55)",
              border: "1.5px solid rgba(147, 197, 253, 0.32)",
              fontSize: "19px",
              fontWeight: 700,
              color: "#f1f5f9",
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                background: "#38bdf8",
              }}
            />
            <span>{division}</span>
          </div>
        </div>

        {/* Center Credential Card */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "#ffffff",
            color: "#0f172a",
            borderRadius: "28px",
            overflow: "hidden",
            boxShadow: "0 28px 64px rgba(0, 0, 0, 0.34)",
          }}
        >
          {/* 3px BDCA Fiber-Optic Accent Hairline */}
          <div
            style={{
              width: "100%",
              height: "5px",
              background:
                "linear-gradient(90deg, #0A2352 0%, #1D4ED8 38%, #0EA5A4 68%, #22C55E 86%, #F97316 100%)",
            }}
          />

          {/* Main Member Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "38px",
              padding: "40px 48px 36px",
            }}
          >
            <div
              style={{
                width: "132px",
                height: "132px",
                borderRadius: "999px",
                background:
                  "linear-gradient(145deg, #edf4ff 0%, #dbeafe 100%)",
                border: "4px solid #cbd5e1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "46px",
                fontWeight: 800,
                color: "#0e4da4",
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
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: "48px",
                    fontWeight: 800,
                    lineHeight: 1.08,
                    color: "#0f172a",
                  }}
                >
                  {displayName}
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "6px 13px",
                    borderRadius: "9px",
                    background:
                      "linear-gradient(135deg, #061024 0%, #0E3B82 100%)",
                    color: "#f8fafc",
                    fontSize: "15px",
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                  }}
                >
                  <div
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "999px",
                      background: "#38bdf8",
                    }}
                  />
                  <span>{badgeTag}</span>
                </div>
              </div>

              <span
                style={{
                  fontSize: "25px",
                  fontWeight: 700,
                  color: "#0e4da4",
                  marginTop: "10px",
                }}
              >
                {position}
              </span>

              {bio ? (
                <span
                  style={{
                    fontSize: "19px",
                    lineHeight: 1.45,
                    color: "#475569",
                    marginTop: "12px",
                  }}
                >
                  {bio.length > 105 ? `${bio.slice(0, 105)}…` : bio}
                </span>
              ) : null}
            </div>
          </div>

          {/* Official BDCA Credential Footer Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 48px",
              background: "#f8fafd",
              borderTop: "1px solid #e2e8f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <svg
                width="26"
                height="26"
                viewBox="0 0 32 32"
                fill="none"
              >
                <path
                  d="M15.5 3.5C8.6 3.5 3 9.1 3 16C3 22.9 8.6 28.5 15.5 28.5C21.2 28.5 26 24.7 27.5 19.5"
                  stroke="#0D3580"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle
                  cx="16.5"
                  cy="16.5"
                  r="8.2"
                  stroke="#0D3580"
                  strokeWidth="1.6"
                />
                <ellipse
                  cx="16.5"
                  cy="16.5"
                  rx="4"
                  ry="8.2"
                  stroke="#0D3580"
                  strokeWidth="1.3"
                />
                <path
                  d="M8.8 14.2H24.2M8.8 18.8H24.2"
                  stroke="#0D3580"
                  strokeWidth="1.2"
                />
                <circle cx="25.8" cy="8.6" r="1.5" fill="#22C55E" />
                <circle cx="27.6" cy="11.4" r="1.5" fill="#F97316" />
                <circle cx="28.3" cy="14.6" r="1.5" fill="#3B82F6" />
              </svg>
              <span
                style={{
                  fontSize: "15px",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  color: "#334155",
                }}
              >
                BDCA CORE CREDENTIAL
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "999px",
                    background: "#22C55E",
                  }}
                />
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "999px",
                    background: "#F97316",
                  }}
                />
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "999px",
                    background: "#2563EB",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: "17px",
                  fontWeight: 600,
                  color: "#475569",
                }}
              >
                {displaySlug}
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
