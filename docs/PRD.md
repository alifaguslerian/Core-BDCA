# Product Requirements Document (PRD)
**Project:** BDCA Core Member Hub  
**Subdomain:** `core.bidarcyberarmy.org`  
**Deployment Target:** Vercel  

---

## 1. Latar Belakang & Tujuan
Bina Darma Cyber Army (BDCA) membutuhkan platform profil digital mandiri (*Link-in-Bio* ala Linktree) yang terhubung langsung dengan QR Code pada lanyard/ID Card fisik setiap anggota inti (*core*).

Platform ini **berdiri sendiri** (tidak digabung ke codebase `bidarcyberarmy.org`), namun mengadopsi identitas visual (palet warna, tipografi, gaya desain) dari web utama agar tetap konsisten. Sistem dirancang dinamis agar mudah menampung pertumbuhan anggota baru seiring periode rekrutmen, dengan prioritas utama pada **kecepatan akses (*Lighthouse Performance 100*)** saat di-scan via perangkat mobile.

---

## 2. User Roles & Kontrol Akses

| Role | Hak Akses & Tanggung Jawab |
| :--- | :--- |
| **Public Visitor** | Mengakses direktori anggota (`/`) dan halaman profil publik (`/[slug]`) melalui scan QR atau link langsung. |
| **Member (Anggota Core)** | Login menggunakan akun yang dibuatkan admin. Hanya dapat mengedit data bebas miliknya sendiri (foto profil, display name, bio, daftar tautan). |
| **Admin (Single Admin)** | Kontrol penuh atas pembuatan/penghapusan akun, email & reset password, URL/slug, generate QR Code, serta seluruh data resmi organisasi (divisi, jabatan, angkatan, status). |

---

## 3. Core User Flows
1. **Scan QR Lanyard (Visitor):** Scan QR fisik → langsung terbuka `core.bidarcyberarmy.org/[slug]` secara instan → melihat identitas resmi BDCA + bio + daftar tautan (sosmed, portofolio, GitHub, dll.).
2. **Self-Service Profil (Member):** Login di `/login` → masuk `/dashboard` → ganti avatar, edit bio, tambah/edit/hapus/urutkan tautan → simpan → halaman publik langsung terbarui.
3. **Manajemen Anggota & Cetak QR (Admin):** Login di `/login` → masuk `/admin` → tambah anggota baru (set email, password awal, slug, divisi, jabatan, angkatan, status) → klik tombol download QR (SVG/PNG) untuk diserahkan ke tim desain lanyard → bagikan kredensial login ke anggota.

---

## 4. Functional Requirements

### A. Public Pages
1. **Core Directory (`/`)**
   - Menampilkan daftar anggota `active` (dan opsi filter `alumni`).
   - Filter ringan berdasarkan **Divisi** dan **Angkatan**.
   - Klik kartu anggota mengarah ke `/[slug]`.
   - Tautan subtle menuju `/login` di header/footer.
2. **Member Profile Card (`/[slug]`)**
   - Desain *mobile-first* (optimal di layar 360px–430px, rapi terpusat di desktop).
   - **Data Resmi (Read-Only):** Foto profil, Nama Lengkap / Display Name, Kode Anggota (opsional), Divisi, Jabatan, Angkatan, Badge Status (`Active` / `Alumni`).
   - **Data Bebas:** Bio singkat (maks. 160 karakter) dan daftar tautan aktif sesuai urutan yang diatur member, lengkap dengan ikon platform.
   - **Perilaku Status:**
     - `active`: Tampil normal di `/` dan `/[slug]`.
     - `alumni`: Tetap bisa diakses di `/[slug]` dengan badge **Alumni**.
     - `inactive`: Disembunyikan dari `/` dan menampilkan halaman minimal "Anggota Tidak Aktif" (HTTP 404/410) saat QR di-scan.

### B. Authentication (`/login`)
- Login berbasis Email & Password.
- **Tidak ada registrasi publik (*Sign Up*).**
- Redirect otomatis sesuai role (`admin` → `/admin`, `member` → `/dashboard`).
- Tidak memerlukan SMTP/email server (reset password dilakukan langsung oleh Admin di panel admin).

### C. Member Dashboard (`/dashboard`)
- **Info Resmi (Read-Only):** Menampilkan Divisi, Jabatan, Angkatan, Status, URL publik, tombol *View Public Profile*, dan tombol *Download QR* milik sendiri.
- **Profile Editor:** Upload/ganti foto profil (otomatis dikompresi ke WebP ringan di sisi client), edit Display Name, edit Bio.
- **Links Manager:** Tambah tautan (pilih platform: GitHub, Instagram, LinkedIn, X, Portfolio, Website, Custom), edit judul & URL, hapus, toggle tampil/sembunyi, dan ubah urutan (tombol naik/turun tanpa library drag-and-drop berat).

### D. Admin Panel (`/admin`)
- **Manajemen Anggota (CRUD):** Tambah, edit, dan hapus anggota. Mengatur Email, Set/Reset Password, Slug URL, Kode Anggota, Nama Lengkap, Divisi, Jabatan, Angkatan, dan Status.
- **QR Code Generator:** Menghasilkan QR Code unik per anggota yang mengarah ke `https://core.bidarcyberarmy.org/[slug]`, dengan opsi download **SVG (vektor siap cetak)** dan **PNG resolusi tinggi**.
- **Moderasi:** Admin dapat melihat/mengedit tautan atau bio anggota jika diperlukan.

---

## 5. Non-Functional Requirements & Guardrails
- **Target Performa (WAJIB):** Skor **Lighthouse Performance 100** pada halaman publik (`/` dan `/[slug]`).
  - Halaman publik wajib berbasis **Server Component (RSC)** dengan *client-side JavaScript* seminimal mungkin.
  - Gunakan *static/ISR caching* + *On-Demand Revalidation* (`revalidatePath`) setiap kali data profil/link disimpan.
  - Tanpa library animasi berat (tanpa Framer Motion/GSAP), tanpa UI kit berat.
- **Deployment & Storage:** Di-deploy di **Vercel**. Penyimpanan foto profil wajib menggunakan *Object Storage* (bukan filesystem lokal).
- **Keamanan & Edge Cases:**
  - Blokir *reserved slugs* (`admin`, `dashboard`, `login`, `logout`, `api`, `assets`, `_next`, `robots.txt`, `sitemap.xml`).
  - Validasi URL tautan member hanya mengizinkan protokol `https://`, `http://`, dan `mailto:` (cegah XSS).
  - Sediakan *seed script* untuk membuat akun admin pertama kali dari `.env`.

---

## 6. Design Direction
- Mengadopsi warna, tipografi, dan gaya visual dari `bidarcyberarmy.org`.
- **Gaya Visual:** Clean, matte, minimalis, kontras tajam, border tipis (`1px`), *tap target* nyaman untuk jari di mobile (min. tinggi 48px untuk tombol link).
- **Hindari:** Efek neon glow berlebihan, gradien ungu-biru generik, dan glassmorphism yang membuat tampilan berat.
- **Aset & Token:** *(Isi kode hex warna & letakkan logo BDCA dari `bidarcyberarmy.org` di `/public/logo.svg` sebelum/saat setup).*