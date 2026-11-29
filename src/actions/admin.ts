"use server";

import { revalidatePath } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { memberLinks, users } from "@/lib/db/schema";
import { deleteMemberAvatarByUrl } from "@/lib/storage";
import {
  createLinkSchema,
  createMemberSchema,
  resetPasswordSchema,
  updateLinkSchema,
  updateMemberByAdminSchema,
} from "@/lib/validation";

export interface ActionResult {
  ok: boolean;
  message?: string;
  error?: string;
}

export async function createMemberAction(
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = createMemberSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    slug: formData.get("slug"),
    memberCode: formData.get("memberCode") ?? undefined,
    fullName: formData.get("fullName"),
    division: formData.get("division"),
    position: formData.get("position"),
    batch: formData.get("batch"),
    status: formData.get("status") ?? "active",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid.",
    };
  }

  const data = parsed.data;
  const db = getDb();

  const [existingEmail, existingSlug] = await Promise.all([
    db.query.users.findFirst({
      where: eq(users.email, data.email),
      columns: { id: true },
    }),
    db.query.users.findFirst({
      where: eq(users.slug, data.slug),
      columns: { id: true },
    }),
  ]);

  if (existingEmail) {
    return { ok: false, error: "Email sudah terdaftar pada akun lain." };
  }
  if (existingSlug) {
    return { ok: false, error: `Slug "/${data.slug}" sudah digunakan.` };
  }

  const passwordHash = await hashPassword(data.password);

  await db.insert(users).values({
    email: data.email,
    passwordHash,
    role: "member",
    slug: data.slug,
    memberCode: data.memberCode,
    fullName: data.fullName,
    displayName: data.fullName,
    division: data.division,
    position: data.position,
    batch: data.batch,
    status: data.status,
  });

  revalidatePath("/");
  revalidatePath(`/${data.slug}`);
  revalidatePath("/admin");

  return {
    ok: true,
    message: `Anggota ${data.fullName} berhasil ditambahkan.`,
  };
}

export async function updateMemberByAdminAction(
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = updateMemberByAdminSchema.safeParse({
    id: formData.get("id"),
    email: formData.get("email"),
    slug: formData.get("slug"),
    memberCode: formData.get("memberCode") ?? undefined,
    fullName: formData.get("fullName"),
    displayName: formData.get("displayName") ?? undefined,
    division: formData.get("division"),
    position: formData.get("position"),
    batch: formData.get("batch"),
    status: formData.get("status"),
    bio: formData.get("bio") ?? undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data anggota tidak valid.",
    };
  }

  const data = parsed.data;
  const db = getDb();

  const current = await db.query.users.findFirst({
    where: eq(users.id, data.id),
    columns: { id: true, slug: true },
  });

  if (!current) {
    return { ok: false, error: "Anggota tidak ditemukan." };
  }

  const [conflictEmail, conflictSlug] = await Promise.all([
    db.query.users.findFirst({
      where: and(eq(users.email, data.email), ne(users.id, data.id)),
      columns: { id: true },
    }),
    db.query.users.findFirst({
      where: and(eq(users.slug, data.slug), ne(users.id, data.id)),
      columns: { id: true },
    }),
  ]);

  if (conflictEmail) {
    return { ok: false, error: "Email sudah digunakan akun lain." };
  }
  if (conflictSlug) {
    return { ok: false, error: `Slug "/${data.slug}" sudah digunakan.` };
  }

  await db
    .update(users)
    .set({
      email: data.email,
      slug: data.slug,
      memberCode: data.memberCode,
      fullName: data.fullName,
      displayName: data.displayName,
      division: data.division,
      position: data.position,
      batch: data.batch,
      status: data.status,
      bio: data.bio,
      updatedAt: new Date(),
    })
    .where(eq(users.id, data.id));

  revalidatePath("/");
  revalidatePath(`/${current.slug}`);
  if (current.slug !== data.slug) {
    revalidatePath(`/${data.slug}`);
  }
  revalidatePath("/admin");
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: `Data ${data.fullName} berhasil diperbarui.`,
  };
}

export async function resetMemberPasswordAction(
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = resetPasswordSchema.safeParse({
    id: formData.get("id"),
    newPassword: formData.get("newPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Password baru tidak valid.",
    };
  }

  const db = getDb();
  const target = await db.query.users.findFirst({
    where: eq(users.id, parsed.data.id),
    columns: { id: true, fullName: true },
  });

  if (!target) {
    return { ok: false, error: "Anggota tidak ditemukan." };
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);

  await db
    .update(users)
    .set({
      passwordHash,
      updatedAt: new Date(),
    })
    .where(eq(users.id, target.id));

  return {
    ok: true,
    message: `Password untuk ${target.fullName} berhasil direset.`,
  };
}

export async function deleteMemberAction(
  memberId: string
): Promise<ActionResult> {
  const session = await requireAdmin();

  if (session.sub === memberId) {
    return {
      ok: false,
      error: "Anda tidak dapat menghapus akun admin yang sedang digunakan.",
    };
  }

  const db = getDb();
  const target = await db.query.users.findFirst({
    where: eq(users.id, memberId),
    columns: { id: true, slug: true, fullName: true, avatarUrl: true },
  });

  if (!target) {
    return { ok: false, error: "Anggota tidak ditemukan." };
  }

  await deleteMemberAvatarByUrl(target.avatarUrl);
  await db.delete(users).where(eq(users.id, target.id));

  revalidatePath("/");
  revalidatePath(`/${target.slug}`);
  revalidatePath("/admin");

  return {
    ok: true,
    message: `Anggota ${target.fullName} berhasil dihapus.`,
  };
}

export async function adminCreateLinkAction(
  userId: string,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = createLinkSchema.safeParse({
    platform: formData.get("platform"),
    title: formData.get("title"),
    url: formData.get("url"),
    isVisible: formData.get("isVisible") !== "false",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tautan tidak valid.",
    };
  }

  const db = getDb();
  const target = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { id: true, slug: true },
  });

  if (!target) {
    return { ok: false, error: "Anggota tidak ditemukan." };
  }

  const existingLinks = await db.query.memberLinks.findMany({
    where: eq(memberLinks.userId, userId),
    columns: { sortOrder: true },
  });

  const nextOrder =
    existingLinks.length > 0
      ? Math.max(...existingLinks.map((l) => l.sortOrder)) + 1
      : 0;

  await db.insert(memberLinks).values({
    userId,
    platform: parsed.data.platform,
    title: parsed.data.title,
    url: parsed.data.url,
    sortOrder: nextOrder,
    isVisible: parsed.data.isVisible,
  });

  revalidatePath(`/${target.slug}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");

  return { ok: true, message: "Tautan anggota berhasil ditambahkan." };
}

export async function adminUpdateLinkAction(
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = updateLinkSchema.safeParse({
    id: formData.get("id"),
    platform: formData.get("platform"),
    title: formData.get("title"),
    url: formData.get("url"),
    isVisible: formData.get("isVisible") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tautan tidak valid.",
    };
  }

  const db = getDb();
  const link = await db.query.memberLinks.findFirst({
    where: eq(memberLinks.id, parsed.data.id),
    with: {
      user: { columns: { slug: true } },
    },
  });

  if (!link) {
    return { ok: false, error: "Tautan tidak ditemukan." };
  }

  await db
    .update(memberLinks)
    .set({
      platform: parsed.data.platform,
      title: parsed.data.title,
      url: parsed.data.url,
      isVisible: parsed.data.isVisible ?? link.isVisible,
      updatedAt: new Date(),
    })
    .where(eq(memberLinks.id, link.id));

  revalidatePath(`/${link.user.slug}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");

  return { ok: true, message: "Tautan anggota berhasil diperbarui." };
}

export async function adminDeleteLinkAction(
  linkId: string
): Promise<ActionResult> {
  await requireAdmin();

  const db = getDb();
  const link = await db.query.memberLinks.findFirst({
    where: eq(memberLinks.id, linkId),
    with: {
      user: { columns: { slug: true } },
    },
  });

  if (!link) {
    return { ok: false, error: "Tautan tidak ditemukan." };
  }

  await db.delete(memberLinks).where(eq(memberLinks.id, link.id));

  revalidatePath(`/${link.user.slug}`);
  revalidatePath("/admin");
  revalidatePath("/dashboard");

  return { ok: true, message: "Tautan anggota berhasil dihapus." };
}
