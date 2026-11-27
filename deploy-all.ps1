# ========================================================================
# SIM-PKL LPTNU UNUGHA Cilacap - Tri-Cloud Automated PowerShell Launcher
# Mahasiswa : Mohammad Asngad (23EO10053)
# DPL       : Ibu Eka Susilowati, S.Si, M.Sc.
# Instansi  : LPTNU UNUGHA Cilacap
# ========================================================================

Write-Host ""
Write-Host "========================================================================" -ForegroundColor Cyan
Write-Host "   🚀 SISTEM DEPLOYMENT OTOMATIS TRILOGI CLOUD: UNUGHA CILACAP" -ForegroundColor Green
Write-Host "   Cloudflare Pages  +  Google Firebase  +  Vercel Serverless" -ForegroundColor Yellow
Write-Host "========================================================================" -ForegroundColor Cyan
Write-Host " Mahasiswa : Mohammad Asngad (23EO10053)" -ForegroundColor White
Write-Host " DPL       : Ibu Eka Susilowati, S.Si, M.Sc." -ForegroundColor White
Write-Host " Fokus     : Network Struktural (Infrastruktur Jaringan & Structured Cabling)" -ForegroundColor White
Write-Host "========================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pilih Aksi Deployment yang Diinginkan:" -ForegroundColor Magenta
Write-Host " [1] Deploy Lengkap ke 3 Cloud Sekaligus (Vercel + Firebase + Cloudflare) [REKOMENDASI]" -ForegroundColor Green
Write-Host " [2] Deploy ke Vercel Saja (Serverless Backend & API)" -ForegroundColor Cyan
Write-Host " [3] Deploy ke Firebase Saja (Firestore Rules & Google Hosting)" -ForegroundColor Yellow
Write-Host " [4] Deploy ke Cloudflare Saja (Pages & Global Edge CDN)" -ForegroundColor White
Write-Host " [5] Sinkronkan Database Lokal ke Cloud Firestore" -ForegroundColor Magenta
Write-Host " [6] Jalankan Server Lokal (http://localhost:3050)" -ForegroundColor DarkCyan
Write-Host " [0] Keluar" -ForegroundColor Gray
Write-Host ""

$pilihan = Read-Host "Masukkan nomor pilihan Anda (0-6)"

switch ($pilihan) {
    "1" {
        Write-Host "`n🚀 Memulai Deployment Lengkap ke 3 Cloud..." -ForegroundColor Green
        node scripts/deploy-all.js --all
    }
    "2" {
        Write-Host "`n▲ Memulai Deployment ke Vercel..." -ForegroundColor Cyan
        node scripts/deploy-all.js --vercel
    }
    "3" {
        Write-Host "`n🔥 Memulai Deployment ke Google Firebase..." -ForegroundColor Yellow
        node scripts/deploy-all.js --firebase
    }
    "4" {
        Write-Host "`n☁️ Memulai Deployment ke Cloudflare Pages..." -ForegroundColor White
        node scripts/deploy-all.js --cloudflare
    }
    "5" {
        Write-Host "`n🗄️ Melakukan Sinkronisasi Database ke Cloud Firestore..." -ForegroundColor Magenta
        node scripts/deploy-all.js --sync-only
    }
    "6" {
        Write-Host "`n💻 Menjalankan Server Aplikasi Lokal..." -ForegroundColor Green
        npm start
    }
    "0" {
        Write-Host "`nSampai jumpa! Semoga kegiatan PKL di LPTNU UNUGHA berjalan lancar dan sukses.`n" -ForegroundColor Green
        exit
    }
    Default {
        Write-Host "`nPilihan tidak dikenal. Menjalankan Deployment Lengkap secara otomatis...`n" -ForegroundColor Yellow
        node scripts/deploy-all.js --all
    }
}
