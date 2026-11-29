import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getSiteUrl } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { memberLinks, users } from "@/lib/db/schema";
import { AdminWorkspace } from "@/components/admin/admin-workspace";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireAdmin();
  const db = getDb();

  const rows = await db.query.users.findMany({
    where: eq(users.role, "member"),
    orderBy: [desc(users.createdAt)],
    with: {
      links: {
        orderBy: [asc(memberLinks.sortOrder), asc(memberLinks.createdAt)],
      },
    },
  });

  const members = rows.map((row) => ({
    id: row.id,
    email: row.email,
    role: row.role,
    slug: row.slug,
    memberCode: row.memberCode,
    fullName: row.fullName,
    displayName: row.displayName,
    division: row.division,
    position: row.position,
    batch: row.batch,
    status: row.status,
    bio: row.bio,
    avatarUrl: row.avatarUrl,
    links: row.links.map((link) => ({
      id: link.id,
      platform: link.platform,
      title: link.title,
      url: link.url,
      sortOrder: link.sortOrder,
      isVisible: link.isVisible,
    })),
  }));

  return (
    <AdminWorkspace
      members={members}
      siteUrl={getSiteUrl()}
      adminEmail={session.email}
    />
  );
}
