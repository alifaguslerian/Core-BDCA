import { createRemoteJWKSet } from "jose/jwks/remote";
import { jwtVerify } from "jose/jwt/verify";

export const CF_ACCESS_HEADER = "cf-access-jwt-assertion";
export const CF_ACCESS_COOKIE = "CF_Authorization";

export interface CloudflareAccessConfig {
  teamDomain: string;
  audiences: string[];
}

export interface CloudflareAccessIdentity {
  email: string;
  sub?: string;
}

function normalizeTeamDomain(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function getCloudflareAccessConfig(): CloudflareAccessConfig | null {
  const rawDomain = process.env.CLOUDFLARE_ACCESS_TEAM_DOMAIN ?? "";
  const rawAud = process.env.CLOUDFLARE_ACCESS_AUD ?? "";

  const teamDomain = normalizeTeamDomain(rawDomain);
  const audiences = rawAud
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!teamDomain || audiences.length === 0) {
    return null;
  }

  return { teamDomain, audiences };
}

export function isCloudflareAccessEnabled(): boolean {
  return getCloudflareAccessConfig() !== null;
}

export function getCloudflareLogoutUrl(): string | null {
  const config = getCloudflareAccessConfig();
  if (!config) return null;
  return `${config.teamDomain}/cdn-cgi/access/logout`;
}

let cachedJwksDomain: string | null = null;
let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getJwksForDomain(teamDomain: string) {
  if (cachedJwks && cachedJwksDomain === teamDomain) {
    return cachedJwks;
  }
  const jwksUrl = new URL(`${teamDomain}/cdn-cgi/access/certs`);
  cachedJwks = createRemoteJWKSet(jwksUrl);
  cachedJwksDomain = teamDomain;
  return cachedJwks;
}

export function extractCloudflareAccessToken(
  headerValue: string | null | undefined,
  cookieValue: string | null | undefined
): string | null {
  const fromHeader = headerValue?.trim();
  if (fromHeader) return fromHeader;
  const fromCookie = cookieValue?.trim();
  if (fromCookie) return fromCookie;
  return null;
}

/**
 * Cryptographically verifies a Cloudflare Access JWT using the Team Domain's
 * public JWKS endpoint and validates issuer + audience (AUD tag).
 */
export async function verifyCloudflareAccessToken(
  token: string
): Promise<CloudflareAccessIdentity | null> {
  const config = getCloudflareAccessConfig();
  if (!config || !token) {
    return null;
  }

  try {
    const jwks = getJwksForDomain(config.teamDomain);
    const { payload } = await jwtVerify(token, jwks, {
      issuer: config.teamDomain,
      audience: config.audiences,
    });

    const rawEmail =
      typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";

    if (!rawEmail) {
      return null;
    }

    return {
      email: rawEmail,
      sub: typeof payload.sub === "string" ? payload.sub : undefined,
    };
  } catch {
    return null;
  }
}
