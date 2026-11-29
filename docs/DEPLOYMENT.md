# Panduan Deployment Produksi (Vercel + Supabase)

Dokumen ini merangkum langkah deploy **BDCA Core (`core.bidarcyberarmy.org`)** ke Vercel serta aturan penting sebelum mencetak QR Code lanyard.

---

## 1. Environment Variables di Vercel

Saat mengimpor repository ke Vercel (*Project Settings → Environment Variables*), pastikan seluruh variabel berikut terisi untuk environment **Production**:

| Key | Nilai |
| :--- | :--- |
| `DATABASE_URL` | Connection string **Session Pooler** Supabase (`aws-...pooler.supabase.com:5432/postgres`) |
| `JWT_SECRET` | String acak minimal 32 karakter (sama dengan lokal atau buat baru khusus produksi) |
| `NEXT_PUBLIC_SITE_URL` | `https://core.bidarcyberarmy.org` *(tanpa garis miring di akhir)* |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret / `service_role` key dari Supabase |
| `SUPABASE_AVATAR_BUCKET` | `avatars` |

> **Catatan:** Variabel `ADMIN_*` tidak wajib dipasang di Vercel jika `npm run db:push` dan `npm run db:seed` sudah dijalankan sebelumnya ke database produksi.

---

## 2. Konfigurasi Domain & Region

- **Region Serverless:** Sudah dikonfigurasi ke `sin1` (Singapore) pada `vercel.json` agar berdekatan dengan database Supabase `ap-southeast-1` dan pengguna di Indonesia.
- **Custom Domain:**
  1. Buka *Vercel Project Settings → Domains*.
  2. Tambahkan `core.bidarcyberarmy.org`.
  3. Tambahkan record DNS `CNAME` (`core` → `cname.vercel-dns.com`) pada pengelola DNS `bidarcyberarmy.org`.
  4. Tunggu sertifikat SSL otomatis aktif.

---

## 3. Checklist Sebelum Cetak QR Code Lanyard

QR Code yang dihasilkan sistem bersifat **deterministik** dan hanya berisi URL permanen `https://core.bidarcyberarmy.org/[slug]`.

1. **Unduh QR dari domain produksi:** Pastikan mengunduh file QR (**SVG** untuk desain vektor cetak, atau **PNG 1024px**) dari `https://core.bidarcyberarmy.org/admin` — **bukan** dari `http://localhost:3000`.
2. **Jangan ubah `URL Slug` setelah cetak:** Kolom `URL Slug` pada modal edit anggota di `/admin` terkunci otomatis untuk mencegah perubahan tak sengaja.
3. **Bebas update profil kapan saja:** Perubahan foto profil, display name, bio, divisi, jabatan, status, maupun daftar tautan **tidak mengubah QR Code** — hasil scan di lanyard akan otomatis menampilkan data terbaru.
4. **Status Anggota Nonaktif:** Jika seorang anggota dinonaktifkan (`status: inactive`), profilnya disembunyikan dari `/` dan hasil scan QR akan menampilkan halaman `404 — Anggota Tidak Aktif`.
