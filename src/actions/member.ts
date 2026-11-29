"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { memberLinks, users } from "@/lib/db/schema";
import { deleteMemberAvatarByUrl, uploadMemberAvatar } from "@/lib/storage";
import {
  createLinkSchema,
  updateLinkSchema,
  updateProfileSchema,
} from "@/lib/validation";

export interface MemberActionResult {
  ok: boolean;
  message?: string;
  error?: string;
  avatarUrl?: string | null;
}

export async function updateOwnProfileAction(
  formData: FormData
): Promise<MemberActionResult> {
  const session = await requireAuth();

  const parsed = updateProfileSchema.safeParse({
    displayName: formData.get("displayName") ?? undefined,
    bio: formData.get("bio") ?? undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data profil tidak valid.",
    };
  }

  const db = getDb();
  const current = await db.query.users.findFirst({
    where: eq(users.id, session.sub),
    columns: { id: true, slug: true },
  });

  if (!current) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  await db
    .update(users)
    .set({
      displayName: parsed.data.displayName,
      bio: parsed.data.bio,
      updatedAt: new Date(),
    })
    .where(eq(users.id, current.id));

  revalidatePath("/");
  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return { ok: true, message: "Profil berhasil diperbarui." };
}

export async function uploadOwnAvatarAction(
  formData: FormData
): Promise<MemberActionResult> {
  const session = await requireAuth();
  const file = formData.get("avatar");

  if (!(file instanceof File)) {
    return { ok: false, error: "File gambar tidak ditemukan." };
  }

  const db = getDb();
  const current = await db.query.users.findFirst({
    where: eq(users.id, session.sub),
    columns: { id: true, slug: true, avatarUrl: true },
  });

  if (!current) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  try {
    const publicUrl = await uploadMemberAvatar(current.id, file);

    await db
      .update(users)
      .set({
        avatarUrl: publicUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.id, current.id));

    await deleteMemberAvatarByUrl(current.avatarUrl);

    revalidatePath("/");
    revalidatePath(`/${current.slug}`);
    revalidatePath("/dashboard");

    return {
      ok: true,
      message: "Foto profil berhasil diperbarui.",
      avatarUrl: publicUrl,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengunggah foto profil.";
    return { ok: false, error: message };
  }
}

export async function removeOwnAvatarAction(): Promise<MemberActionResult> {
  const session = await requireAuth();
  const db = getDb();

  const current = await db.query.users.findFirst({
    where: eq(users.id, session.sub),
    columns: { id: true, slug: true, avatarUrl: true },
  });

  if (!current) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  await deleteMemberAvatarByUrl(current.avatarUrl);
  await db
    .update(users)
    .set({
      avatarUrl: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, current.id));

  revalidatePath("/");
  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: "Foto profil dihapus.",
    avatarUrl: null,
  };
}

export async function createOwnLinkAction(
  formData: FormData
): Promise<MemberActionResult> {
  const session = await requireAuth();

  const parsed = createLinkSchema.safeParse({
    platform: formData.get("platform"),
    title: formData.get("title"),
    url: formData.get("url"),
    isVisible: true,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tautan tidak valid.",
    };
  }

  const db = getDb();
  const current = await db.query.users.findFirst({
    where: eq(users.id, session.sub),
    columns: { id: true, slug: true },
  });

  if (!current) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  const existingLinks = await db.query.memberLinks.findMany({
    where: eq(memberLinks.userId, current.id),
    columns: { sortOrder: true },
  });

  const nextOrder =
    existingLinks.length > 0
      ? Math.max(...existingLinks.map((l) => l.sortOrder)) + 1
      : 0;

  await db.insert(memberLinks).values({
    userId: current.id,
    platform: parsed.data.platform,
    title: parsed.data.title,
    url: parsed.data.url,
    sortOrder: nextOrder,
    isVisible: true,
  });

  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return { ok: true, message: "Tautan berhasil ditambahkan." };
}

export async function updateOwnLinkAction(
  formData: FormData
): Promise<MemberActionResult> {
  const session = await requireAuth();

  const parsed = updateLinkSchema.safeParse({
    id: formData.get("id"),
    platform: formData.get("platform"),
    title: formData.get("title"),
    url: formData.get("url"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tautan tidak valid.",
    };
  }

  const db = getDb();
  const [current, targetLink] = await Promise.all([
    db.query.users.findFirst({
      where: eq(users.id, session.sub),
      columns: { id: true, slug: true },
    }),
    db.query.memberLinks.findFirst({
      where: and(
        eq(memberLinks.id, parsed.data.id),
        eq(memberLinks.userId, session.sub)
      ),
      columns: { id: true },
    }),
  ]);

  if (!current || !targetLink) {
    return { ok: false, error: "Tautan tidak ditemukan." };
  }

  await db
    .update(memberLinks)
    .set({
      platform: parsed.data.platform,
      title: parsed.data.title,
      url: parsed.data.url,
      updatedAt: new Date(),
    })
    .where(eq(memberLinks.id, targetLink.id));

  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return { ok: true, message: "Tautan berhasil diperbarui." };
}

export async function toggleOwnLinkVisibilityAction(
  linkId: string
): Promise<MemberActionResult> {
  const session = await requireAuth();
  const db = getDb();

  const [current, targetLink] = await Promise.all([
    db.query.users.findFirst({
      where: eq(users.id, session.sub),
      columns: { id: true, slug: true },
    }),
    db.query.memberLinks.findFirst({
      where: and(
        eq(memberLinks.id, linkId),
        eq(memberLinks.userId, session.sub)
      ),
      columns: { id: true, isVisible: true },
    }),
  ]);

  if (!current || !targetLink) {
    return { ok: false, error: "Tautan tidak ditemukan." };
  }

  await db
    .update(memberLinks)
    .set({
      isVisible: !targetLink.isVisible,
      updatedAt: new Date(),
    })
    .where(eq(memberLinks.id, targetLink.id));

  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return {
    ok: true,
    message: targetLink.isVisible
      ? "Tautan disembunyikan dari profil publik."
      : "Tautan ditampilkan di profil publik.",
  };
}

export async function deleteOwnLinkAction(
  linkId: string
): Promise<MemberActionResult> {
  const session = await requireAuth();
  const db = getDb();

  const [current, targetLink] = await Promise.all([
    db.query.users.findFirst({
      where: eq(users.id, session.sub),
      columns: { id: true, slug: true },
    }),
    db.query.memberLinks.findFirst({
      where: and(
        eq(memberLinks.id, linkId),
        eq(memberLinks.userId, session.sub)
      ),
      columns: { id: true },
    }),
  ]);

  if (!current || !targetLink) {
    return { ok: false, error: "Tautan tidak ditemukan." };
  }

  await db.delete(memberLinks).where(eq(memberLinks.id, targetLink.id));

  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return { ok: true, message: "Tautan berhasil dihapus." };
}

export async function reorderOwnLinkAction(
  linkId: string,
  direction: "up" | "down"
): Promise<MemberActionResult> {
  const session = await requireAuth();
  const db = getDb();

  const current = await db.query.users.findFirst({
    where: eq(users.id, session.sub),
    columns: { id: true, slug: true },
  });

  if (!current) {
    return { ok: false, error: "Akun tidak ditemukan." };
  }

  const ordered = await db.query.memberLinks.findMany({
    where: eq(memberLinks.userId, current.id),
    orderBy: [asc(memberLinks.sortOrder), asc(memberLinks.createdAt)],
    columns: { id: true, sortOrder: true },
  });

  const idx = ordered.findIndex((item) => item.id === linkId);
  if (idx === -1) {
    return { ok: false, error: "Tautan tidak ditemukan." };
  }

  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= ordered.length) {
    return { ok: true };
  }

  const nextOrder = [...ordered];
  const [moved] = nextOrder.splice(idx, 1);
  if (!moved) return { ok: true };
  nextOrder.splice(swapIdx, 0, moved);

  await db.transaction(async (tx) => {
    for (let i = 0; i < nextOrder.length; i++) {
      const item = nextOrder[i];
      if (!item) continue;
      await tx
        .update(memberLinks)
        .set({ sortOrder: i, updatedAt: new Date() })
        .where(eq(memberLinks.id, item.id));
    }
  });

  revalidatePath(`/${current.slug}`);
  revalidatePath("/dashboard");

  return { ok: true, message: "Urutan tautan diperbarui." };
}
