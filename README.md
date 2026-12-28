# SIMA-SMANBO — Sistem Informasi Manajemen Inventaris Berbasis Web pada SMAN 1 Bojonggede

Aplikasi web responsif untuk pengelolaan inventaris sarana dan prasarana sekolah secara terpusat di **SMAN 1 Bojonggede**. SIMA menggantikan alur pencatatan manual berbasis kertas dan lembar kerja Excel terpisah dengan satu basis data relasional terpusat yang dapat diakses melalui desktop maupun ponsel.

- **Laman Produksi:** https://sima-smanbo.vercel.app
- **Repositori GitHub:** https://github.com/hannameilova/SIMA-SMANBO

---

## Fitur Utama (MVP)

- **Autentikasi & Role-Based Access Control (RBAC):** Login menggunakan NIP dan kata sandi berbasis JSON Web Token (JWT) untuk peran **Wakasek Sarpras** (akses penuh) dan **Tata Usaha** (modul Peminjaman & Pengembalian).
- **Dashboard:** Ringkasan total unit fisik, distribusi kondisi barang (*Baik*, *Rusak Ringan*, *Rusak Berat*), daftar barang sedang dipinjam, stok opname terakhir, aktivitas terbaru, dan tombol aksi cepat.
- **Master Inventaris:** Pengelolaan **Data Aset** (tambah barang multi-lokasi, ubah data, detail aset, tambah pengadaan) dan **Data Lokasi/Ruangan**, lengkap dengan pencarian, filter, reset, dan *pagination*.
- **Stok Opname Digital:** Pemilihan ruangan, pemeriksaan jumlah fisik per kondisi, simpan draf, tinjauan ringkasan selisih (tabel), dan konfirmasi pembaruan stok otomatis.
- **Perpindahan Aset:** Pencatatan mutasi barang antar-ruangan beserta validasi stok, alasan perpindahan, penanda tidak layak pakai, dan riwayat mutasi.
- **Peminjaman & Pengembalian:** Pencatatan peminjaman barang berharga, validasi stok dan tanggal batas pengembalian (default `23:59`), indikator *Terlambat*, pencatatan pengembalian, serta tab *Riwayat Dikembalikan*.
- **Riwayat Aktivitas (Audit Trail):** Perekaman otomatis seluruh aktivitas dan perubahan data (*read-only*) lengkap dengan filter jenis, pengguna, rentang tanggal, dan modal detail.

---

## Teknologi yang Digunakan

| Komponen | Teknologi & Versi |
| --- | --- |
| **Frontend** | Next.js `16.4.2`, React `19.3.0`, Tailwind CSS `v4`, `lucide-react` `1.59.0`, `jspdf` `4.2.1` |
| **Backend** | Node.js, Express `5.3.0`, `mysql2` `3.24.6`, `jsonwebtoken` `9.0.3`, `bcryptjs` `3.0.3`, `multer` `2.1.1` |
| **Database** | MySQL (14 tabel relasional) |
| **Hosting** | Vercel (Frontend & API Serverless) dan Railway (Database MySQL) |

---

## Cara Instalasi & Menjalankan Secara Lokal

### Prasyarat
- **Node.js** (disarankan v20 atau lebih baru) dan **npm**
- **MySQL Server** (lokal atau instance Railway)

### Langkah Instalasi

1. **Kloning repositori**
   ```bash
   git clone https://github.com/hannameilova/SIMA-SMANBO.git
   cd SIMA-SMANBO
   ```

2. **Siapkan basis data MySQL**
   - Buat database baru di MySQL (misalnya `sima_db`).
   - Impor berkas skema SQL (`sima_db_28122026.sql`) ke database tersebut.

3. **Konfigurasi dan jalankan Backend**
   ```bash
   npm install
   ```
   - Buat berkas `.env` di folder root proyek berdasarkan contoh pada bagian **Contoh Variabel Lingkungan** di bawah.
   - Jalankan server backend:
     ```bash
     npm run dev
     ```
     *(Secara default backend berjalan pada port `3000`.)*

4. **Konfigurasi dan jalankan Frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   ```
   - Sesuaikan `NEXT_PUBLIC_API_URL` pada `frontend/.env.local` agar mengarah ke URL backend lokal (misalnya `http://localhost:3000`).
   - Jalankan server frontend:
     ```bash
     npm run dev
     ```
     *(Frontend berjalan pada `http://localhost:3001`.)*

---

## Contoh Variabel Lingkungan (`.env.example`)

> **Peringatan Keamanan:** Jangan pernah mengunggah berkas `.env`, `.env.local`, kata sandi asli, token JWT, atau API key ke repositori GitHub. Pastikan `.env*` tetap tercantum di `.gitignore`.

### 1. Backend (`/.env`)
```env
# Server
PORT=3000

# Autentikasi JWT (isi dengan string acak yang kuat)
JWT_SECRET=ganti_dengan_secret_key_yang_kuat

# Koneksi Database MySQL (opsi 1: parameter terpisah)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=kata_sandi_mysql_anda
DB_NAME=sima_db
DB_POOL_LIMIT=5

# Koneksi Database MySQL (opsi 2: URL koneksi Railway / cloud)
# DATABASE_URL=mysql://user:password@host:port/database
```

### 2. Frontend (`/frontend/.env.example` → `/frontend/.env.local`)
```env
# URL Backend Express.js
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## Anggota Tim

**Kelompok 4 — Program Studi S1 Sistem Informasi, Fakultas Ilmu Komputer, UPN "Veteran" Jakarta**

| Nama | NIM | 
| --- | --- |
| **Thara Carissa Kameshwara** | `2310512072` |
| **Hanna Meilova Nababan** | `2310512081` |
| **Annabelle Evrilya Savhisnu** | `2310512083` |