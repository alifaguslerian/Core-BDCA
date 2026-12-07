"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  clearSessionCookie,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { getCloudflareLogoutUrl } from "@/lib/cloudflare-access";
import { loginSchema } from "@/lib/validation";

export interface LoginActionState {
  error?: string;
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Email atau password tidak valid.",
    };
  }

  let destination = "/dashboard";

  try {
    const db = getDb();
    const user = await db.query.users.findFirst({
      where: eq(users.email, parsed.data.email),
    });

    if (!user) {
      return { error: "Email atau password salah." };
    }

    const passwordMatches = await verifyPassword(
      parsed.data.password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return { error: "Email atau password salah." };
    }

    if (user.role === "member" && user.status === "inactive") {
      return {
        error:
          "Akun Anda berstatus tidak aktif. Hubungi admin BDCA untuk informasi lebih lanjut.",
      };
    }

    await setSessionCookie({
      sub: user.id,
      email: user.email,
      role: user.role,
      slug: user.slug,
    });

    destination = user.role === "admin" ? "/admin" : "/dashboard";
  } catch (error) {
    console.error("[loginAction] Error:", error);
    return {
      error: "Terjadi gangguan saat memproses login. Periksa koneksi database.",
    };
  }

  redirect(destination);
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  const cfLogoutUrl = getCloudflareLogoutUrl();
  if (cfLogoutUrl) {
    redirect(cfLogoutUrl);
  }
  redirect("/login");
}
