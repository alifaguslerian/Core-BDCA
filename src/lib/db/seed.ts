import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { createClient } from "@supabase/supabase-js";
import * as schema from "./schema";
import { isReservedSlug } from "../validation";

config({ path: ".env.local" });
config({ path: ".env" });

async function ensureAvatarBucket() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucketName = process.env.SUPABASE_AVATAR_BUCKET?.trim() || "avatars";

  if (!supabaseUrl || !serviceRoleKey) {
    console.log(
      "[db:seed] Skipping Storage bucket check (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set)."
    );
    return;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: buckets, error: listError } =
    await supabase.storage.listBuckets();
  if (listError) {
    console.warn(
      `[db:seed] Could not verify Storage bucket "${bucketName}": ${listError.message}`
    );
    return;
  }

  const exists = buckets.some((b) => b.name === bucketName);
  if (exists) {
    console.log(`[db:seed] Storage bucket "${bucketName}" already exists.`);
    return;
  }

  const { error: createError } = await supabase.storage.createBucket(
    bucketName,
    {
      public: true,
      allowedMimeTypes: ["image/webp"],
      fileSizeLimit: 2 * 1024 * 1024,
    }
  );

  if (createError) {
    console.warn(
      `[db:seed] Failed to create Storage bucket "${bucketName}": ${createError.message}`
    );
  } else {
    console.log(`[db:seed] Created public Storage bucket "${bucketName}".`);
  }
}

async function seedAdmin() {
  const databaseUrl = process.env.DATABASE_URL;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "BDCA Administrator";
  const adminSlug = (process.env.ADMIN_SLUG?.trim() || "bdca-admin").toLowerCase();

  if (!databaseUrl) {
    console.error("[db:seed] Missing DATABASE_URL environment variable.");
    process.exit(1);
  }
  if (!adminEmail || !adminPassword) {
    console.error(
      "[db:seed] Missing ADMIN_EMAIL or ADMIN_PASSWORD environment variables."
    );
    process.exit(1);
  }
  if (adminPassword.length < 8) {
    console.error("[db:seed] ADMIN_PASSWORD must be at least 8 characters.");
    process.exit(1);
  }
  if (isReservedSlug(adminSlug)) {
    console.error(
      `[db:seed] ADMIN_SLUG "${adminSlug}" is a reserved system slug. Choose another slug.`
    );
    process.exit(1);
  }

  const client = postgres(databaseUrl, { prepare: false, max: 1 });
  const db = drizzle(client, { schema });

  try {
    const existing = await db.query.users.findFirst({
      where: eq(schema.users.email, adminEmail),
    });

    const passwordHash = await bcrypt.hash(adminPassword, 12);

    if (existing) {
      await db
        .update(schema.users)
        .set({
          passwordHash,
          role: "admin",
          fullName: adminName,
          updatedAt: new Date(),
        })
        .where(eq(schema.users.id, existing.id));

      console.log(`[db:seed] Updated existing admin account: ${adminEmail}`);
    } else {
      await db.insert(schema.users).values({
        email: adminEmail,
        passwordHash,
        role: "admin",
        slug: adminSlug,
        memberCode: "BDCA-ADMIN",
        fullName: adminName,
        displayName: adminName,
        division: "Core Management",
        position: "System Administrator",
        batch: "Core",
        status: "inactive",
        bio: null,
      });

      console.log(`[db:seed] Created initial admin account: ${adminEmail}`);
    }

    await ensureAvatarBucket();
  } finally {
    await client.end();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error("[db:seed] Failed:", error);
  process.exit(1);
});
