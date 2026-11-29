# BDCA Core (`core.bidarcyberarmy.org`)

Platform profil digital mandiri (*Link-in-Bio*) dan direktori anggota inti **Bina Darma Cyber Army (BDCA)** yang terhubung dengan QR Code pada lanyard/ID Card fisik.

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript strict)
- **Styling:** Tailwind CSS v4 + CSS Design Tokens (`src/app/globals.css`)
- **Database:** PostgreSQL (Supabase) + Drizzle ORM
- **Storage:** Supabase Storage (WebP 400×400px avatar, kompresi di sisi client)
- **Auth:** Stateless JWT (`jose`) di HttpOnly cookie + `bcryptjs`
- **Validation:** `zod` (termasuk reserved slug blocklist & URL protocol whitelist)
- **QR Code:** `qrcode` (download SVG vektor cetak & PNG 1024px)

## Setup Lokal

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Isi variabel environment di `.env`:
   - `DATABASE_URL`: Connection string PostgreSQL Supabase.
   - `JWT_SECRET`: String acak minimal 32 karakter.
   - `NEXT_PUBLIC_SITE_URL`: `https://core.bidarcyberarmy.org` (atau `http://localhost:3000` saat lokal).
   - `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_AVATAR_BUCKET` (buat bucket public bernama `avatars` di Supabase Storage).
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `ADMIN_SLUG` untuk akun admin pertama.
3. Install dependencies, push schema ke PostgreSQL, dan seed akun admin:
   ```bash
   npm install
   npm run db:push
   npm run db:seed
   ```
4. Jalankan server lokal:
   ```bash
   npm run dev
   ```

## Kustomisasi Identitas Visual
- Aset logo resmi tersimpan di `public/logo-mark.jpg` (ikon/favicon) dan `public/logo-full.jpg` (header & OpenGraph).
- Sesuaikan kode hex warna dan radius pada blok `:root` di `src/app/globals.css`.

## Deployment ke Vercel
1. Hubungkan repository ke Vercel dan set semua variabel environment dari `.env.example`.
2. Tambahkan custom domain `core.bidarcyberarmy.org`.
3. Jalankan `npm run db:push` dan `npm run db:seed` terhadap database produksi sebelum login pertama di `/login`.
