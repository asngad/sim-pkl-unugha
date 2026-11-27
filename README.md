# 🎓 SIM-PKL | Sistem Informasi Laporan PKL LPTNU UNUGHA Cilacap
### Otomasi Trilogi Cloud: Cloudflare Pages + Google Firebase + Vercel Serverless

Aplikasi web modern berbasis **Node.js Express** yang diotomasi dan terintegrasi penuh ke **3 Platform Cloud**:
1. **Google Firebase:** Realtime Cloud Firestore Database & Cloud Storage.
2. **Vercel:** Serverless API backend execution & Node.js hosting elastis.
3. **Cloudflare:** Pages Edge Hosting, Global CDN, SSL HTTPS otomatis, dan proteksi DDoS.

* **Nama Mahasiswa:** Mohammad Asngad (NIM: 23EO10053)
* **Program Studi / Fakultas:** S1 Informatika / FMIKOM UNUGHA Cilacap
* **Fokus Keilmuan:** Network Struktural (Infrastruktur Jaringan & Structured Cabling)
* **Instansi Tempat PKL:** Lembaga Pendidikan Tinggi Nahdlatul Ulama (LPTNU) UNUGHA Cilacap
* **Dosen Pembimbing Lapangan (DPL):** Ibu Eka Susilowati, S.Si, M.Sc.
* **Pembimbing Lapangan (Instansi):** Bapak Agun Nurul Widiantoro, S.Kom
* **Periode PKL:** 23 November 2026 s.d. 23 Januari 2027 (54 Hari Kerja / 9 Minggu)

---

## ⚡ Otomasi Deployment 3 Cloud Sekaligus (1-Klik)

Aplikasi ini sudah dilengkapi skrip orkestrasi otomatis. Anda cukup menjalankan satu perintah di terminal:

```bash
# Opsi 1: Menggunakan NPM Script
npm run deploy:all

# Opsi 2: Menggunakan PowerShell Launcher Interaktif (Windows)
.\deploy-all.ps1
```

Skrip ini akan secara otomatis:
1. Memeriksa integritas berkas dan konfigurasi `.env`.
2. Menyinkronkan seluruh database 54 hari kegiatan dan 9 minggu ke **Cloud Firestore**.
3. Mendeploy backend API Node.js Express ke **Vercel Production**.
4. Mendeploy Firestore Security Rules ke **Google Firebase**.
5. Mendeploy aset frontend ke **Cloudflare Pages Edge**.
6. Menampilkan ringkasan URL live di terminal.

### Perintah Khusus Per Platform:
- `npm run deploy:vercel` : Deploy ke Vercel Serverless saja
- `npm run deploy:firebase` : Deploy ke Firebase Hosting & Rules saja
- `npm run deploy:cloudflare` : Deploy ke Cloudflare Pages Edge saja
- `npm run sync:cloud` : Sinkronisasi data lokal ke Cloud Firestore tanpa deploy ulang

---

## 🚀 Fitur Utama & Menu Navigasi

1. **Dashboard Utama:**
   - Metrik KPI: Total 54 Hari Kerja, 9 Minggu Kalender Aktif, Ketercapaian Laporan Harian, Status Verifikasi DPL.
   - Grafik Interaktif: Distribusi Jam Praktik Mingguan (Chart.js) dan Donut Chart Status Validasi DPL.
   - Ringkasan aktivitas harian terbaru & catatan bimbingan terkini dari Ibu Eka Susilowati, S.Si, M.Sc.

2. **Profile Peserta & Pembimbing:**
   - Identitas lengkap mahasiswa pelaksana PKL.
   - Data resmi Dosen Pembimbing Lapangan (DPL) dan jadwal evaluasi berkala.
   - Profil instansi LPTNU UNUGHA Cilacap dan pembimbing lapangan.
   - Fitur edit profil yang tersimpan secara persisten.

3. **Manajemen Laporan PKL:**
   - **Laporan Harian (Daily Logbook):** 54 hari kerja praktik terstruktur lengkap dengan filter per minggu (M1 s.d. M9), pencarian instan, rincian Progres Input (Alat/Bahan/Data), Progres Luaran (Output Fisik/Konfigurasi), Kendala & Solusi, Catatan DPL, serta fitur CRUD (Tambah, Edit, Hapus) dan **Export to CSV/Excel**.
   - **Laporan Mingguan (Weekly Summary):** Rekapitulasi 9 minggu berisi tema fokus, akumulasi jam kerja, ringkasan output, dan form evaluasi/nilai DPL.
   - **Laporan Akhir (Final Report):** Struktur bab laporan (Bab I s.d. Bab V), status progres per bab, daftar lampiran pendukung, dan tautan dokumen Word/PDF.

4. **Master Data:**
   - Master Mahasiswa
   - Master DPL & Pembimbing Lapangan
   - Master Fokus Kompetensi Network Struktural (Cabling, Rack, VLAN, AP PoE, Troubleshooting)
   - Master Periode Minggu (M1 - M9)

---

## 🛠️ Panduan Menjalankan Aplikasi Secara Lokal (Node.js)

1. Buka Terminal / PowerShell di folder proyek:
   ```bash
   cd d:\PKL\aplikasi-laporan-pkl
   ```

2. Jalankan server Node.js:
   ```bash
   npm start
   ```
   *(atau `node server.js`)*

3. Buka browser dan akses alamat:
   ```
   http://localhost:3050
   ```
   *(Jika port 3050 terpakai, sistem akan otomatis berpindah ke port berikutnya seperti 3051, 3052, dst.)*
   *Aplikasi sudah dilengkapi data awal 54 hari kegiatan dan langsung dapat digunakan (Hybrid Storage Mode).*

---

## 🔥 Panduan Integrasi Cloud Firebase (Firestore)

Aplikasi ini menggunakan arsitektur **Hybrid Storage**: bekerja offline/lokal tanpa konfigurasi, dan otomatis beralih ke **Cloud Firebase** saat konfigurasi diaktifkan.

Langkah mengaktifkan Firebase:
1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat project baru (misal: `sim-pkl-unugha`).
2. Masuk ke **Build > Firestore Database**, lalu klik **Create database** (pilih mode Test atau Production).
3. Di **Project Settings > General**, tambahkan Web App (`</>`) dan salin objek konfigurasi `firebaseConfig`.
4. Buka file `.env` di folder `aplikasi-laporan-pkl`, lalu masukkan nilainya:
   ```env
   FIREBASE_API_KEY=AIzaSyD...
   FIREBASE_AUTH_DOMAIN=sim-pkl-unugha.firebaseapp.com
   FIREBASE_PROJECT_ID=sim-pkl-unugha
   FIREBASE_STORAGE_BUCKET=sim-pkl-unugha.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=123456789012
   FIREBASE_APP_ID=1:123456789012:web:...
   ```
5. Restart server (`npm start`). Indikator di pojok kiri bawah akan berubah menjadi **🔥 Cloud Firebase Aktif**.

---

## ☁️ Panduan Deploy ke Vercel

Aplikasi ini telah dilengkapi file konfigurasi `vercel.json` dan handler serverless `api/index.js` sehingga dapat langsung dideploy ke Vercel dengan 2 cara:

### Cara 1: Menggunakan Vercel CLI (Sangat Cepat)
1. Install Vercel CLI (jika belum ada):
   ```bash
   npm install -g vercel
   ```
2. Jalankan perintah deploy dari folder proyek:
   ```bash
   cd d:\PKL\aplikasi-laporan-pkl
   vercel
   ```
3. Ikuti petunjuk di terminal (pilih default). Setelah selesai, Anda akan mendapatkan URL live seperti:
   `https://aplikasi-laporan-pkl-unugha.vercel.app`

### Cara 2: Melalui Git & Dashboard Vercel
1. Buat repository di GitHub dan push folder `aplikasi-laporan-pkl`.
2. Buka [Vercel Dashboard](https://vercel.com/) lalu klik **Add New > Project**.
3. Import repository GitHub Anda.
4. Pada bagian **Environment Variables**, tambahkan variabel Firebase dari file `.env`:
   - `FIREBASE_API_KEY`
   - `FIREBASE_AUTH_DOMAIN`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_STORAGE_BUCKET`
   - `FIREBASE_MESSAGING_SENDER_ID`
   - `FIREBASE_APP_ID`
5. Klik **Deploy**! Vercel akan otomatis membuild dan mempublikasikan aplikasi Anda secara online.

---

## 📁 Struktur Berkas Proyek

```
aplikasi-laporan-pkl/
├── package.json              # Definisi dependensi & skrip Node.js
├── server.js                 # Server Express API lokal & handler utama
├── vercel.json               # Konfigurasi routing serverless Vercel
├── .env.example              # Template variabel lingkungan Firebase
├── .env                      # Variabel lingkungan aktif
├── api/
│   └── index.js              # Entrypoint serverless untuk Vercel
├── services/
│   └── firebase.js           # Engine penyimpanan hybrid & konektor Cloud Firebase
├── data/
│   ├── initialData.js        # Dataset awal 54 hari, 9 minggu & master data
│   └── db.json               # Database lokal persisten
├── public/
│   ├── index.html            # Antarmuka SPA (Dashboard, Profile, Laporan, Master)
│   ├── css/
│   │   └── style.css         # Styling kustom, font, & optimasi cetak
│   ├── js/
│   │   └── app.js            # Router, state management, interaksi API, grafik Chart.js
│   └── assets/
│       └── unugha_logo.png   # Logo resmi Universitas Nahdlatul Ulama Al Ghazali
└── README.md                 # Petunjuk instalasi dan deployment
```
