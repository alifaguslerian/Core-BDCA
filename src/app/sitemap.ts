import type { MetadataRoute } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { getSiteUrl } from "@/lib/constants";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { users } from "@/lib/db/schema";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];

  if (!isDatabaseConfigured()) {
    return entries;
  }

  try {
    const db = getDb();
    const members = await db.query.users.findMany({
      where: and(
        eq(users.role, "member"),
        inArray(users.status, ["active", "alumni"])
      ),
      columns: { slug: true, updatedAt: true },
    });

    for (const member of members) {
      entries.push({
        url: `${siteUrl}/${member.slug}`,
        lastModified: member.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // Return base sitemap if DB is temporarily unreachable
  }

  return entries;
}
