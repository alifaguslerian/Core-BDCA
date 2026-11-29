import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { getMemberPublicUrl } from "@/lib/constants";
import { getDb } from "@/lib/db";
import { memberLinks, users } from "@/lib/db/schema";
import { MemberDashboard } from "@/components/dashboard/member-dashboard";

export const metadata: Metadata = {
  title: "Dashboard Anggota",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireAuth();
  const db = getDb();

  const member = await db.query.users.findFirst({
    where: eq(users.id, session.sub),
    columns: {
      id: true,
      role: true,
      email: true,
      slug: true,
      fullName: true,
      displayName: true,
      division: true,
      position: true,
      batch: true,
      status: true,
      bio: true,
      avatarUrl: true,
    },
    with: {
      links: {
        orderBy: [asc(memberLinks.sortOrder), asc(memberLinks.createdAt)],
        columns: {
          id: true,
          platform: true,
          title: true,
          url: true,
          sortOrder: true,
          isVisible: true,
        },
      },
    },
  });

  if (!member) {
    redirect("/login");
  }

  return (
    <MemberDashboard
      member={{
        id: member.id,
        role: member.role,
        email: member.email,
        slug: member.slug,
        fullName: member.fullName,
        displayName: member.displayName,
        division: member.division,
        position: member.position,
        batch: member.batch,
        status: member.status,
        bio: member.bio,
        avatarUrl: member.avatarUrl,
      }}
      links={member.links.map((link) => ({
        id: link.id,
        platform: link.platform,
        title: link.title,
        url: link.url,
        sortOrder: link.sortOrder,
        isVisible: link.isVisible,
      }))}
      publicUrl={getMemberPublicUrl(member.slug)}
    />
  );
}
