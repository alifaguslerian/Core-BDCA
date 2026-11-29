<div align="center">
  <img src="./public/logo-mark.jpg" alt="BDCA Logo" width="72" height="72" />
  <h1>BDCA Core</h1>
  <p>
    <strong>Official Core Member Hub &amp; QR-linked Digital Identity Directory</strong><br />
    Bina Darma Cyber Army — <code>core.bidarcyberarmy.org</code>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15%20App%20Router-000000?style=flat-square&logo=nextdotjs" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Drizzle%20ORM-PostgreSQL-C5F74F?style=flat-square&logo=drizzle&logoColor=black" alt="Drizzle ORM" />
    <img src="https://img.shields.io/badge/Supabase-DB%20%2B%20Storage-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Deploy-Vercel%20(sin1)-000000?style=flat-square&logo=vercel" alt="Vercel" />
  </p>
</div>

---

## Ringkasan

**BDCA Core** adalah platform direktori dan profil digital mandiri (*Link-in-Bio*) untuk anggota inti **Bina Darma Cyber Army (BDCA)** yang terhubung langsung dengan **QR Code pada lanyard / ID Card fisik** setiap anggota.

Dirancang terpisah dari situs utama `bidarcyberarmy.org` dengan prioritas **kecepatan akses mobile** (*Server Components + ISR + On-Demand Revalidation*) saat QR Code di-scan di lapangan.

---

## Tampilan Aplikasi

### Direktori Publik (`/`)
Menampilkan daftar anggota inti terverifikasi dengan pencarian instan serta filter berdasarkan **Divisi**, **Angkatan**, dan **Status**.

![Direktori Publik BDCA Core](./docs/screenshots/directory-desktop.png)

### Kartu Profil Mobile (`/[slug]`) & Dashboard Anggota (`/dashboard`)
<table>
  <tr>
    <td width="38%" align="center" valign="top">
      <strong>Kartu Profil Saat QR Di-scan (Mobile)</strong><br /><br />
      <img src="./docs/screenshots/profile-mobile.png" alt="Kartu Profil Mobile" width="280" />
    </td>
    <td width="62%" align="center" valign="top">
      <strong>Dashboard Self-Service Anggota (<code>/dashboard</code>)</strong><br /><br />
      <img src="./docs/screenshots/member-dashboard.png" alt="Dashboard Anggota" />
      <br /><br />
      <strong>Generator QR Lanyard SVG &amp; PNG (<code>/admin</code>)</strong><br /><br />
      <img src="./docs/screenshots/admin-qr-modal.png" alt="Modal QR Code Lanyard" />
    </td>
  </tr>
</table>

---

## Fitur Utama & Pemisahan Peran

| Role | Rute | Hak Akses |
| :--- | :--- | :--- |
| **Public Visitor** | `/`, `/[slug]` | Melihat direktori anggota (`active`/`alumni`), filter divisi & angkatan, serta membuka kartu profil digital melalui scan QR lanyard. |
| **Member (Anggota Core)** | `/dashboard` | Melihat data resmi BDCA (*read-only*), mengunggah foto profil (otomatis di-crop & dikompresi ke **WebP 400×400px** di browser), mengedit Display Name & Bio, mengelola + mengurutkan tautan, serta mengunduh QR pribadi. |
| **Admin** | `/admin` | CRUD anggota inti, mengatur data resmi (divisi, jabatan, angkatan, kode, status), reset password anggota, proteksi kunci `URL Slug` agar QR cetak aman, moderasi tautan/bio, serta unduh QR Code **SVG (vektor cetak)** & **PNG (1024px)**. |

---

## Arsitektur, Performa & Keamanan

- **Performance-First:** Halaman publik `/` dan `/[slug]` menggunakan **React Server Components (RSC)** + **ISR** (`revalidate = 3600`) + on-demand `revalidatePath` setiap kali ada perubahan dari `/dashboard` atau `/admin`. Halaman `/[slug]` tidak memuat client JS berat.
- **Kompresi Avatar WebP Client-Side:** Foto profil dari kamera/galeri otomatis di-crop persegi dan dikompresi ke `400×400px` WebP sebelum diunggah ke Supabase Storage bucket `avatars`.
- **Stateless Auth & Middleware Guard:** JWT (`jose`, Edge-safe) dalam HttpOnly cookie + hash password `bcryptjs` (cost 12). Middleware memisahkan ketat rute `/admin` dan `/dashboard`.
- **Validasi & Guardrails:** Validasi penuh dengan `zod`, blocklist *reserved slugs* (`admin`, `dashboard`, `login`, `api`, dll.), whitelist protokol URL (`https://`, `http://`, `mailto:` saja untuk mencegah XSS), proteksi kunci slug di mode Edit, dan security headers di `next.config.ts`.
- **Low-Latency Deployment:** `vercel.json` menetapkan region fungsi ke `sin1` (Singapore), satu lokasi dengan Supabase `ap-southeast-1` dan pengguna di Indonesia.

---

## Struktur Proyek

```text
BdcaCore/
├── docs/
│   ├── PRD.md                  # Product Requirements Document
│   ├── DEPLOYMENT.md           # Panduan deploy Vercel & cetak QR lanyard
│   └── screenshots/            # Aset tangkapan layar dokumentasi
├── public/
│   ├── logo-mark.jpg           # Logo ikon BDCA & favicon
│   └── logo-full.jpg           # Logo horizontal BDCA & OpenGraph default
├── src/
│   ├── actions/                # Server Actions (auth, admin, member)
│   ├── app/
│   │   ├── [slug]/             # Kartu profil publik RSC + 404 anggota nonaktif
│   │   ├── admin/              # Panel khusus admin
│   │   ├── api/qr/[slug]/      # Endpoint generator QR Code (SVG & PNG)
│   │   ├── dashboard/          # Dashboard self-service anggota
│   │   ├── login/              # Gerbang login (tanpa sign-up publik)
│   │   ├── globals.css         # CSS Design Tokens BDCA
│   │   ├── page.tsx            # Direktori publik (/)
│   │   ├── robots.ts           # Konfigurasi robots.txt
│   │   └── sitemap.ts          # Dynamic sitemap.xml
│   ├── components/             # Komponen modular (admin, auth, dashboard, public, ui)
│   ├── lib/                    # Auth, session, Drizzle DB, storage, QR, validation
│   └── middleware.ts           # Proteksi rute /admin, /dashboard, /login
├── drizzle.config.ts
├── next.config.ts
└── vercel.json
```

---

## Setup Lokal

### 1. Prasyarat
- Node.js 20+
- Project **Supabase** (PostgreSQL + Storage)

### 2. Instalasi & Konfigurasi
```bash
git clone <url-repository>
cd BdcaCore
npm install
cp .env.example .env
```

Isi variabel berikut di `.env`:

| Variabel | Keterangan |
| :--- | :--- |
| `DATABASE_URL` | URI PostgreSQL Supabase (gunakan **Session pooler** port `5432` untuk IPv4). |
| `JWT_SECRET` | String acak minimal 32 karakter (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` saat lokal, atau `https://core.bidarcyberarmy.org` di produksi. |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL Supabase (`https://<project-ref>.supabase.co`). |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret / `service_role` key Supabase (khusus server-side upload avatar). |
| `SUPABASE_AVATAR_BUCKET` | Nama bucket public Storage (default: `avatars`). |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `ADMIN_SLUG` | Kredensial akun admin pertama untuk `npm run db:seed`. |

### 3. Migrasi Database, Seed Admin & Jalankan Server
```bash
npm run db:push    # Push schema Drizzle ke PostgreSQL
npm run db:seed    # Buat akun admin pertama + buat bucket Storage "avatars" otomatis
npm run dev        # Jalankan dev server di http://localhost:3000
```

### Daftar Script NPM

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan development server (Turbopack) |
| `npm run build` | Build produksi Next.js |
| `npm run start` | Menjalankan server produksi hasil build |
| `npm run typecheck` | Pemeriksaan TypeScript strict (`tsc --noEmit`) |
| `npm run lint` | Pemeriksaan ESLint (`next lint`) |
| `npm run db:push` | Sinkronisasi schema Drizzle ke database |
| `npm run db:seed` | Seed akun admin pertama & pastikan bucket `avatars` tersedia |
| `npm run db:studio` | Membuka Drizzle Studio untuk inspeksi database |

---

## Dokumentasi Lanjutan

- **[Panduan Deploy Vercel & Checklist Cetak QR Lanyard](./docs/DEPLOYMENT.md)**
- **[Product Requirements Document (PRD)](./docs/PRD.md)**

---

<div align="center">
  <sub>Dikembangkan oleh Divisi Software Development — <strong>Bina Darma Cyber Army (BDCA)</strong></sub>
</div>
