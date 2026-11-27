#!/usr/bin/env node
/**
 * SIM-PKL LPTNU UNUGHA Cilacap - Tri-Cloud Automated Deployer
 * Platform Integrasi: Cloudflare Pages + Google Firebase + Vercel Serverless
 * Mahasiswa : Mohammad Asngad (23EO10053)
 * DPL       : Eka Susilowati, S.Si, M.Sc.
 * Instansi  : LPTNU UNUGHA Cilacap
 */

const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Terminal ANSI Styling Colors
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  bgBlue: '\x1b[44m',
  white: '\x1b[37m'
};

function banner() {
  console.log(`\n${c.cyan}${c.bold}========================================================================${c.reset}`);
  console.log(`${c.green}${c.bold}   🚀 OTOMASI TRILOGI CLOUD: CLOUDFLARE + FIREBASE + VERCEL   ${c.reset}`);
  console.log(`${c.white}   Sistem Informasi Laporan PKL LPTNU UNUGHA Cilacap (2026/2027)${c.reset}`);
  console.log(`${c.white}   Mahasiswa : Mohammad Asngad (NIM: 23EO10053)${c.reset}`);
  console.log(`${c.white}   DPL       : Ibu Eka Susilowati, S.Si, M.Sc.${c.reset}`);
  console.log(`${c.white}   Fokus     : Network Struktural (Infrastruktur Jaringan & Cabling)${c.reset}`);
  console.log(`${c.cyan}${c.bold}========================================================================${c.reset}\n`);
}

function runCommand(title, command, options = {}) {
  console.log(`${c.yellow}${c.bold}▶ [Menjalankan] ${title}...${c.reset}`);
  console.log(`${c.cyan}  $ ${command}${c.reset}\n`);
  try {
    const result = execSync(command, {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..'),
      env: { ...process.env, ...options.env }
    });
    console.log(`\n${c.green}✔ ${title} BERHASIL!${c.reset}\n`);
    return true;
  } catch (error) {
    console.error(`\n${c.red}✘ ${title} Mengalami Masalah:${c.reset}`, error.message);
    if (!options.continueOnError) {
      console.log(`${c.yellow}⚠️  Catatan: Pastikan Anda telah login ke CLI platform terkait (Vercel/Firebase/Cloudflare).${c.reset}\n`);
    }
    return false;
  }
}

async function runDeploy() {
  banner();

  const args = process.argv.slice(2);
  const targetAll = args.length === 0 || args.includes('--all');
  const targetVercel = targetAll || args.includes('--vercel');
  const targetFirebase = targetAll || args.includes('--firebase');
  const targetCloudflare = targetAll || args.includes('--cloudflare');
  const syncOnly = args.includes('--sync-only');

  const appDir = path.join(__dirname, '..');
  const results = {
    sync: 'BELUM DIJALANKAN',
    vercel: 'DILEWATI',
    firebase: 'DILEWATI',
    cloudflare: 'DILEWATI'
  };

  // 1. PRE-FLIGHT CHECK
  console.log(`${c.bold}${c.white}[LANGKAH 1/5] Memeriksa Integritas File & Lingkungan Kerja...${c.reset}`);
  const requiredFiles = ['package.json', 'server.js', 'vercel.json', 'firebase.json', 'wrangler.toml'];
  for (const f of requiredFiles) {
    if (fs.existsSync(path.join(appDir, f))) {
      console.log(`  ${c.green}✔ ${f} ditemukan.${c.reset}`);
    } else {
      console.error(`  ${c.red}✘ ${f} tidak ditemukan!${c.reset}`);
    }
  }

  // 2. CLOUD FIRESTORE DATA SYNC
  console.log(`\n${c.bold}${c.white}[LANGKAH 2/5] Menguji & Menyinkronkan Database ke Cloud Firestore...${c.reset}`);
  try {
    const storage = require('../services/firebase');
    const syncRes = await storage.syncToFirestore();
    if (syncRes.success) {
      console.log(`  ${c.green}✔ Sukses sinkronisasi ${syncRes.countHarian} hari & ${syncRes.countMingguan} minggu ke Cloud Firestore!${c.reset}`);
      results.sync = 'BERHASIL DISINKRONKAN';
    } else {
      console.log(`  ${c.yellow}ℹ️ Mode Hybrid Local Storage Aktif (${syncRes.message || 'Kredensial Firebase belum terisi di .env'})${c.reset}`);
      console.log(`  ${c.white}   Data lokal di db.json tetap siap dideploy ke serverless Vercel & Cloudflare.${c.reset}`);
      results.sync = 'HYBRID LOCAL MODE (DATA AMAN)';
    }
  } catch (err) {
    console.log(`  ${c.yellow}ℹ️ ${err.message}${c.reset}`);
    results.sync = 'HYBRID LOCAL MODE';
  }

  if (syncOnly) {
    console.log(`\n${c.green}${c.bold}Proses sinkronisasi selesai (--sync-only).${c.reset}\n`);
    return;
  }

  // 3. VERCEL DEPLOYMENT
  if (targetVercel) {
    console.log(`\n${c.bold}${c.white}[LANGKAH 3/5] Deploy Backend API & Serverless ke Vercel...${c.reset}`);
    console.log(`${c.cyan}  Platform Vercel menangani eksekusi Node.js Express & Serverless API Routes.${c.reset}`);
    const ok = runCommand('Deploy ke Vercel (Production)', 'npx vercel --prod --yes', { continueOnError: true });
    results.vercel = ok ? 'BERHASIL DEPLOYED' : 'PERLU LOGIN (npx vercel login)';
  }

  // 4. FIREBASE DEPLOYMENT
  if (targetFirebase) {
    console.log(`\n${c.bold}${c.white}[LANGKAH 4/5] Deploy Security Rules & Hosting ke Google Firebase...${c.reset}`);
    console.log(`${c.cyan}  Platform Firebase menangani Firestore Database Rules & CDN Google Hosting.${c.reset}`);
    const ok = runCommand('Deploy ke Firebase Hosting & Firestore Rules', 'npx firebase deploy --only hosting,firestore', { continueOnError: true });
    results.firebase = ok ? 'BERHASIL DEPLOYED' : 'PERLU LOGIN (npx firebase login)';
  }

  // 5. CLOUDFLARE DEPLOYMENT
  if (targetCloudflare) {
    console.log(`\n${c.bold}${c.white}[LANGKAH 5/5] Deploy Frontend Pages & Edge Network ke Cloudflare...${c.reset}`);
    console.log(`${c.cyan}  Platform Cloudflare menangani Global Edge Caching, SSL Gratis, & DDoS Shield.${c.reset}`);
    const ok = runCommand('Deploy ke Cloudflare Pages', 'npx wrangler pages deploy public --project-name=sim-pkl-unugha', { continueOnError: true });
    results.cloudflare = ok ? 'BERHASIL DEPLOYED' : 'PERLU LOGIN (npx wrangler login)';
  }

  // FINAL SUMMARY DASHBOARD
  console.log(`\n${c.cyan}${c.bold}========================================================================${c.reset}`);
  console.log(`${c.green}${c.bold}            📊 RINGKASAN STATUS DEPLOYMENT TRILOGI CLOUD             ${c.reset}`);
  console.log(`${c.cyan}${c.bold}========================================================================${c.reset}`);
  console.log(`  1. 🗄️  Cloud Firestore Sync   : ${c.bold}${results.sync}${c.reset}`);
  console.log(`  2. ▲  Vercel Serverless API  : ${c.bold}${results.vercel}${c.reset}`);
  console.log(`  3. 🔥 Google Firebase CDN     : ${c.bold}${results.firebase}${c.reset}`);
  console.log(`  4. ☁️  Cloudflare Pages Edge  : ${c.bold}${results.cloudflare}${c.reset}`);
  console.log(`${c.cyan}------------------------------------------------------------------------${c.reset}`);
  console.log(`${c.white}  Aplikasi Laporan PKL Network Struktural LPTNU UNUGHA siap digunakan!${c.reset}`);
  console.log(`${c.white}  Untuk menjalankan di komputer lokal kapan saja: ${c.bold}${c.green}npm start${c.reset} (Port 3050)`);
  console.log(`${c.cyan}${c.bold}========================================================================${c.reset}\n`);
}

runDeploy().catch(err => {
  console.error('Fatal Deployment Error:', err);
  process.exit(1);
});
