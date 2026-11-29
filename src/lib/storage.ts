import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_BUCKET = "avatars";
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB ceiling after client WebP compression

function getSupabaseAdmin(): { client: SupabaseClient; bucket: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_AVATAR_BUCKET?.trim() || DEFAULT_BUCKET;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase Storage belum dikonfigurasi (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)."
    );
  }

  const client = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return { client, bucket };
}

export async function uploadMemberAvatar(
  userId: string,
  file: File
): Promise<string> {
  if (file.type !== "image/webp") {
    throw new Error("Format avatar harus WebP.");
  }
  if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) {
    throw new Error("Ukuran avatar harus di bawah 2MB.");
  }

  const { client, bucket } = getSupabaseAdmin();
  const buffer = Buffer.from(await file.arrayBuffer());
  const objectPath = `${userId}/${Date.now()}.webp`;

  const { error } = await client.storage.from(bucket).upload(objectPath, buffer, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`Gagal mengunggah avatar ke storage: ${error.message}`);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(objectPath);
  return data.publicUrl;
}

export async function deleteMemberAvatarByUrl(
  avatarUrl: string | null | undefined
): Promise<void> {
  if (!avatarUrl) return;
  try {
    const { client, bucket } = getSupabaseAdmin();
    const marker = `/storage/v1/object/public/${bucket}/`;
    const index = avatarUrl.indexOf(marker);
    if (index === -1) return;

    const objectPath = decodeURIComponent(avatarUrl.slice(index + marker.length));
    if (!objectPath) return;

    await client.storage.from(bucket).remove([objectPath]);
  } catch {
    // Non-fatal cleanup error; avoid blocking profile update.
  }
}
