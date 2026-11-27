/**
 * SIM-PKL LPTNU UNUGHA Cilacap - Frontend Core Logic
 * Author: Mohammad Asngad (23EO10053)
 * DPL: Eka Susilowati, S.Si, M.Sc.
 */

// Application State
const state = {
  currentUser: null,
  profile: null,
  harian: [],
  mingguan: [],
  akhir: null,
  master: null,
  currentView: 'dashboard',
  currentLaporanTab: 'harian',
  currentMasterTab: 'dpl',
  charts: {
    weekly: null,
    donut: null
  }
};

// ==================== AUTHENTICATION & LOGIN ====================
function initAuth() {
  const cached = localStorage.getItem('sim_pkl_user');
  if (cached) {
    try {
      state.currentUser = JSON.parse(cached);
      updateAuthUI();
      hideLoginScreen();
    } catch (e) {
      showLoginScreen();
    }
  } else {
    showLoginScreen();
  }
}

function showLoginScreen() {
  const screen = document.getElementById('screen-login');
  if (screen) {
    screen.classList.remove('hidden');
    document.getElementById('login-error-alert')?.classList.add('hidden');
  }
}

function hideLoginScreen() {
  const screen = document.getElementById('screen-login');
  if (screen) screen.classList.add('hidden');
}

function updateAuthUI() {
  const u = state.currentUser;
  if (!u) return;

  const sideAvatar = document.getElementById('side-user-avatar');
  const sideName = document.getElementById('side-user-name');
  const sideRole = document.getElementById('side-user-role-badge');
  const sideNim = document.getElementById('side-user-nim');

  const topAvatar = document.getElementById('top-user-avatar');
  const topName = document.getElementById('top-user-name');
  const topRole = document.getElementById('top-user-role');

  if (sideAvatar) sideAvatar.innerText = u.avatar || 'U';
  if (sideName) sideName.innerText = u.name;
  if (sideRole) sideRole.innerText = u.roleName || u.role;
  if (sideNim) sideNim.innerText = u.nim ? `NIM: ${u.nim}` : (u.nidn ? `NIDN: ${u.nidn}` : (u.nip ? `NIP: ${u.nip}` : u.username));

  if (topAvatar) topAvatar.innerText = u.avatar || 'U';
  if (topName) topName.innerText = u.name;
  if (topRole) topRole.innerText = u.roleName || u.role;
}

async function handleLoginSubmit(e) {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const submitBtn = document.getElementById('btn-login-submit');
  const errAlert = document.getElementById('login-error-alert');
  const errMsg = document.getElementById('login-error-msg');

  if (errAlert) errAlert.classList.add('hidden');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Memverifikasi...</span>';
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();

    if (data.success && data.user) {
      state.currentUser = data.user;
      localStorage.setItem('sim_pkl_user', JSON.stringify(data.user));
      updateAuthUI();
      hideLoginScreen();
      showToast(`Selamat datang, ${data.user.name}!`, 'success');
    } else {
      if (errAlert && errMsg) {
        errMsg.innerText = data.error || 'NIM / Username atau Password salah';
        errAlert.classList.remove('hidden');
      }
      showToast(data.error || 'Gagal login', 'error');
    }
  } catch (err) {
    if (errAlert && errMsg) {
      errMsg.innerText = 'Terjadi kesalahan koneksi server.';
      errAlert.classList.remove('hidden');
    }
    showToast('Koneksi login bermasalah', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-arrow-right-to-bracket"></i><span>Masuk ke SIM-PKL</span>';
    }
  }
}

async function quickLoginRole(role) {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role })
    });
    const data = await res.json();
    if (data.success && data.user) {
      state.currentUser = data.user;
      localStorage.setItem('sim_pkl_user', JSON.stringify(data.user));
      updateAuthUI();
      hideLoginScreen();
      showToast(`Login berhasil sebagai ${data.user.roleName} (${data.user.name})`, 'success');
    }
  } catch (err) {
    showToast('Gagal melakukan login cepat', 'error');
  }
}

function logoutConfirm() {
  if (confirm('Apakah Anda yakin ingin keluar (logout) dari SIM-PKL?')) {
    logout();
  }
}

function logout() {
  localStorage.removeItem('sim_pkl_user');
  state.currentUser = null;
  showLoginScreen();
  showToast('Anda telah berhasil keluar dari akun.', 'info');
}

function togglePasswordVisibility() {
  const pwdInput = document.getElementById('login-password');
  const icon = document.getElementById('icon-toggle-pwd');
  if (!pwdInput) return;

  if (pwdInput.type === 'password') {
    pwdInput.type = 'text';
    if (icon) icon.className = 'fa-regular fa-eye-slash';
  } else {
    pwdInput.type = 'password';
    if (icon) icon.className = 'fa-regular fa-eye';
  }
}

function openRegisterModal() {
  openModal('modal-register');
}

async function handleRegisterSubmit(e) {
  e.preventDefault();
  const nama = document.getElementById('reg-nama').value.trim();
  const nim = document.getElementById('reg-nim').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const kontak = document.getElementById('reg-kontak').value.trim();
  const dpl_nama = document.getElementById('reg-dpl').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-password-confirm').value;
  const btn = document.getElementById('btn-reg-submit');

  if (password !== confirmPassword) {
    showToast('Konfirmasi kata sandi tidak cocok!', 'error');
    return;
  }

  if (password.length < 4) {
    showToast('Password minimal 4 karakter!', 'error');
    return;
  }

  if (btn) btn.disabled = true;

  try {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nama, nim, email, kontak, dpl_nama, password })
    });
    const data = await res.json();

    if (data.success && data.user) {
      showToast(data.message || 'Pendaftaran berhasil!', 'success');
      closeModal('modal-register');
      state.currentUser = data.user;
      localStorage.setItem('sim_pkl_user', JSON.stringify(data.user));
      updateAuthUI();
      hideLoginScreen();
      showToast(`Selamat datang di SIM-PKL, ${data.user.name}!`, 'success');
    } else {
      showToast(data.error || 'Pendaftaran akun gagal', 'error');
    }
  } catch (err) {
    showToast('Terjadi kesalahan koneksi server saat mendaftar', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openResetPasswordModal() {
  openModal('modal-reset-password');
}

async function handleResetPasswordSubmit(e) {
  e.preventDefault();
  const identifier = document.getElementById('reset-identifier').value.trim();
  const newPassword = document.getElementById('reset-new-password').value;
  const confirmPassword = document.getElementById('reset-confirm-password').value;
  const btn = document.getElementById('btn-reset-submit');

  if (newPassword !== confirmPassword) {
    showToast('Konfirmasi kata sandi baru tidak cocok!', 'error');
    return;
  }

  if (newPassword.length < 4) {
    showToast('Password minimal 4 karakter!', 'error');
    return;
  }

  if (btn) btn.disabled = true;

  try {
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, newPassword })
    });
    const data = await res.json();

    if (data.success) {
      showToast(data.message, 'success');
      closeModal('modal-reset-password');
      const loginUser = document.getElementById('login-username');
      const loginPwd = document.getElementById('login-password');
      if (loginUser) loginUser.value = identifier;
      if (loginPwd) {
        loginPwd.value = newPassword;
        loginPwd.focus();
      }
    } else {
      showToast(data.error || 'Gagal mereset kata sandi', 'error');
    }
  } catch (err) {
    showToast('Terjadi kesalahan saat memproses reset password', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
  initAuth();
  await loadAllData();
  navigate('dashboard');
  checkFirebaseStatus();
});

async function loadAllData() {
  try {
    const [resProfile, resHarian, resMingguan, resAkhir, resMaster] = await Promise.all([
      fetch('/api/profile').then(r => r.json()),
      fetch('/api/harian').then(r => r.json()),
      fetch('/api/mingguan').then(r => r.json()),
      fetch('/api/akhir').then(r => r.json()),
      fetch('/api/master').then(r => r.json())
    ]);

    state.profile = resProfile;
    state.harian = resHarian;
    state.mingguan = resMingguan;
    state.akhir = resAkhir;
    state.master = resMaster;

    updateUIProfile();
    renderDashboard();
    renderHarianTable();
    renderMingguanCards();
    renderLaporanAkhir();
    renderMasterTable();
  } catch (err) {
    console.error('Gagal memuat data:', err);
    showToast('Gagal memuat data dari server', 'error');
  }
}

async function checkFirebaseStatus() {
  await checkCloudStatus();
}

async function checkCloudStatus() {
  try {
    const res = await fetch('/api/cloud/status').then(r => r.json());
    
    // Update Firebase card & badges
    const badgeFb = document.getElementById('badge-status-firebase');
    const infoFb = document.getElementById('info-status-firebase');
    if (res.firebase && res.firebase.active) {
      if (badgeFb) {
        badgeFb.className = 'px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800';
        badgeFb.innerText = 'Connected';
      }
      if (infoFb) infoFb.innerText = `Project: ${res.firebase.projectId}`;
    } else {
      if (badgeFb) {
        badgeFb.className = 'px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800';
        badgeFb.innerText = 'Hybrid Local';
      }
      if (infoFb) infoFb.innerText = `Status: Hybrid Local Ready`;
    }

    // Update Vercel card & badges
    const badgeVercel = document.getElementById('badge-status-vercel');
    const infoVercel = document.getElementById('info-status-vercel');
    if (res.vercel) {
      if (badgeVercel) {
        badgeVercel.innerText = res.vercel.deployed ? 'Deployed Live' : 'Ready (Local)';
        badgeVercel.className = res.vercel.deployed 
          ? 'px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800'
          : 'px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800';
      }
      if (infoVercel) infoVercel.innerText = `Region: ${res.vercel.region} (${res.vercel.environment})`;
    }

    // Update Cloudflare card & badges
    const badgeCf = document.getElementById('badge-status-cloudflare');
    const infoCf = document.getElementById('info-status-cloudflare');
    if (res.cloudflare) {
      if (badgeCf) {
        badgeCf.innerText = res.cloudflare.active ? 'Edge Proxied' : 'Configured';
        badgeCf.className = res.cloudflare.active
          ? 'px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800'
          : 'px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800';
      }
      if (infoCf) infoCf.innerText = `Edge: ${res.cloudflare.edgeRay}`;
    }
  } catch (e) {
    console.warn('Gagal membaca status cloud:', e);
  }
}

// ==================== NAVIGATION ROUTER ====================
function navigate(viewName, subtab = null) {
  state.currentView = viewName;

  document.querySelectorAll('.view-panel').forEach(panel => panel.classList.add('hidden'));
  document.querySelectorAll('.nav-link').forEach(btn => btn.classList.remove('active'));

  const target = document.getElementById(`view-${viewName}`);
  const navBtn = document.getElementById(`nav-${viewName}`);
  if (target) target.classList.remove('hidden');
  if (navBtn) navBtn.classList.add('active');

  const pageTitle = document.getElementById('page-title');
  const pageSubtitle = document.getElementById('page-subtitle');

  if (viewName === 'dashboard') {
    pageTitle.innerText = 'Dashboard Utama';
    pageSubtitle.innerText = 'Ringkasan aktivitas PKL bidang Network Struktural';
    renderDashboard();
  } else if (viewName === 'profile') {
    pageTitle.innerText = 'Profil Akademik & Pembimbing';
    pageSubtitle.innerText = 'Identitas Mahasiswa, Dosen Pembimbing Lapangan (DPL), & LPTNU';
    updateUIProfile();
  } else if (viewName === 'laporan') {
    pageTitle.innerText = 'Manajemen Laporan PKL';
    pageSubtitle.innerText = 'Laporan Harian, Rekapitulasi Mingguan DPL, dan Laporan Akhir';
    if (subtab) switchLaporanTab(subtab);
  } else if (viewName === 'master') {
    pageTitle.innerText = 'Master Data Sistem';
    pageSubtitle.innerText = 'Kelola referensi pembimbing, periode minggu, dan fokus kompetensi';
    renderMasterTable();
  }
}

function switchLaporanTab(tabName) {
  state.currentLaporanTab = tabName;
  ['harian', 'mingguan', 'akhir'].forEach(t => {
    const btn = document.getElementById(`subtab-${t}`);
    const content = document.getElementById(`tab-content-${t}`);
    if (t === tabName) {
      btn.className = 'tab-btn active px-4 py-2 rounded-t-lg transition flex items-center gap-2';
      content.classList.remove('hidden');
    } else {
      btn.className = 'tab-btn px-4 py-2 rounded-t-lg transition flex items-center gap-2 text-slate-500 hover:text-slate-800';
      content.classList.add('hidden');
    }
  });

  if (tabName === 'harian') renderHarianTable();
  if (tabName === 'mingguan') renderMingguanCards();
  if (tabName === 'akhir') renderLaporanAkhir();
}

// ==================== PROFILE RENDERING ====================
function updateUIProfile() {
  if (!state.profile) return;
  const p = state.profile;

  document.getElementById('side-user-name').innerText = p.nama;
  document.getElementById('side-user-nim').innerText = `NIM: ${p.nim}`;

  document.getElementById('prof-nama').innerText = p.nama;
  document.getElementById('prof-nim').innerText = `NIM: ${p.nim}`;
  document.getElementById('prof-prodi').innerText = `${p.prodi} • ${p.fakultas}`;
  document.getElementById('prof-kampus').innerText = p.kampus;
  document.getElementById('prof-ttl').innerText = p.tempat_lahir;
  document.getElementById('prof-kontak').innerText = p.kontak;
  document.getElementById('prof-email').innerText = p.email;

  document.getElementById('prof-dpl-nama').innerText = p.dpl_nama;
  document.getElementById('prof-pl-nama').innerText = p.pembimbing_lapangan;
}

// Status Helper & Badges
function getStatusBadge(status) {
  const s = String(status || '').trim();
  if (s === 'Disetujui' || s === 'Disetujui DPL') {
    return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300/60 inline-flex items-center gap-1 shadow-sm"><i class="fa-solid fa-circle-check text-[9px]"></i> Disetujui</span>`;
  } else if (s === 'Diajukan') {
    return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-800 border border-sky-300/60 inline-flex items-center gap-1 shadow-sm"><i class="fa-solid fa-paper-plane text-[9px]"></i> Diajukan</span>`;
  } else if (s === 'Revisi' || s === 'Perlu Revisi') {
    return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300/60 inline-flex items-center gap-1 shadow-sm"><i class="fa-solid fa-triangle-exclamation text-[9px]"></i> Perlu Revisi</span>`;
  } else {
    return `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300/60 inline-flex items-center gap-1 shadow-sm"><i class="fa-solid fa-clock text-[9px]"></i> Pending Review</span>`;
  }
}

function onStatusHarianChange(val) {
  const parafCb = document.getElementById('form-harian-paraf');
  if (!parafCb) return;
  if (val === 'Diajukan' || val === 'Pending' || val === 'Revisi') {
    parafCb.checked = false;
  } else if (val === 'Disetujui') {
    parafCb.checked = true;
  }
}

// ==================== DASHBOARD RENDERING ====================
function renderDashboard() {
  if (!state.harian || !state.mingguan) return;

  const totalDays = state.harian.length;
  const approvedDays = state.harian.filter(h => h.status === 'Disetujui' || h.status === 'Disetujui DPL').length;
  const submittedDays = state.harian.filter(h => h.status === 'Diajukan').length;
  const pendingDays = state.harian.filter(h => h.status === 'Pending' || h.status === 'Pending Review' || h.status === 'Menunggu Review').length;
  const revisionDays = state.harian.filter(h => h.status === 'Revisi' || h.status === 'Perlu Revisi').length;

  document.getElementById('dash-stat-days').innerText = `${totalDays} Hari`;
  document.getElementById('dash-stat-harian').innerText = `${approvedDays} / ${totalDays}`;
  document.getElementById('dash-stat-mingguan').innerText = `${state.mingguan.length} Minggu`;

  const recentTbody = document.getElementById('dash-recent-tbody');
  recentTbody.innerHTML = '';
  const recents = state.harian.slice(0, 5);

  recents.forEach(row => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/80 transition';
    
    // Media indicator
    let mediaHtml = '<span class="text-slate-300">-</span>';
    if (row.gambar && row.video) {
      mediaHtml = `<div class="flex items-center justify-center gap-1.5"><img src="${row.gambar}" class="media-thumb" onclick="openMediaViewer('image', '${row.gambar}', '${row.hari_tanggal}')" title="Lihat Foto"><span class="video-badge" onclick="openMediaViewer('video', '${row.video}', '${row.hari_tanggal}')"><i class="fa-solid fa-play"></i></span></div>`;
    } else if (row.gambar) {
      mediaHtml = `<img src="${row.gambar}" class="media-thumb mx-auto" onclick="openMediaViewer('image', '${row.gambar}', '${row.hari_tanggal}')" title="Lihat Foto">`;
    } else if (row.video) {
      mediaHtml = `<span class="video-badge mx-auto" onclick="openMediaViewer('video', '${row.video}', '${row.hari_tanggal}')"><i class="fa-solid fa-play"></i> Video</span>`;
    }

    tr.innerHTML = `
      <td class="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">${row.hari_tanggal}</td>
      <td class="px-4 py-3 text-slate-500 whitespace-nowrap">${row.minggu}</td>
      <td class="px-4 py-3 max-w-xs truncate" title="${row.rencana_kegiatan}">${row.rencana_kegiatan}</td>
      <td class="px-4 py-3 max-w-xs truncate text-emerald-700" title="${row.progres_luaran}">${row.progres_luaran}</td>
      <td class="px-3 py-3 text-center whitespace-nowrap">${mediaHtml}</td>
      <td class="px-4 py-3 text-center whitespace-nowrap">
        ${getStatusBadge(row.status)}
      </td>
    `;
    recentTbody.appendChild(tr);
  });

  renderWeeklyChart();
  renderDonutChart(approvedDays, submittedDays, pendingDays, revisionDays);
}

function renderWeeklyChart() {
  const ctx = document.getElementById('weeklyChart');
  if (!ctx) return;

  if (state.charts.weekly) state.charts.weekly.destroy();

  const labels = ['M-1', 'M-2', 'M-3', 'M-4', 'M-5', 'M-6', 'M-7', 'M-8', 'M-9'];
  const dataHours = [40, 40, 42, 40, 38, 40, 44, 40, 36];
  const targetHours = [40, 40, 40, 40, 40, 40, 40, 40, 40];

  state.charts.weekly = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Jam Praktik Terlaksana',
          data: dataHours,
          backgroundColor: '#16a34a',
          borderRadius: 6
        },
        {
          label: 'Target Kurikulum (40 Jam/Mgg)',
          data: targetHours,
          type: 'line',
          borderColor: '#0284c7',
          borderWidth: 2,
          pointBackgroundColor: '#0284c7',
          pointRadius: 4,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } }
      },
      scales: {
        y: { beginAtZero: true, max: 50, grid: { color: '#f1f5f9' } },
        x: { grid: { display: false } }
      }
    }
  });
}

function renderDonutChart(approved, submitted, pending, revision) {
  const ctx = document.getElementById('statusDonutChart');
  if (!ctx) return;

  if (state.charts.donut) state.charts.donut.destroy();

  const dataValues = [approved, submitted || 0, pending || 0, revision || 0];

  state.charts.donut = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Disetujui DPL', 'Diajukan', 'Pending Review', 'Perlu Revisi'],
      datasets: [{
        data: dataValues,
        backgroundColor: ['#16a34a', '#0284c7', '#f59e0b', '#e11d48'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
      }
    }
  });
}

// ==================== LAPORAN HARIAN (CRUD & MEDIA) ====================
function renderHarianTable() {
  const tbody = document.getElementById('table-harian-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const filterMinggu = document.getElementById('filter-minggu')?.value || 'all';
  const filterStatus = document.getElementById('filter-status')?.value || 'all';
  const keyword = document.getElementById('search-harian')?.value.toLowerCase().trim() || '';

  let filtered = [...state.harian];

  if (filterMinggu !== 'all') {
    filtered = filtered.filter(item => item.minggu === filterMinggu);
  }

  if (filterStatus !== 'all') {
    if (filterStatus === 'Disetujui') {
      filtered = filtered.filter(item => item.status === 'Disetujui' || item.status === 'Disetujui DPL');
    } else if (filterStatus === 'Diajukan') {
      filtered = filtered.filter(item => item.status === 'Diajukan');
    } else if (filterStatus === 'Pending') {
      filtered = filtered.filter(item => item.status === 'Pending' || item.status === 'Pending Review' || item.status === 'Menunggu Review');
    } else if (filterStatus === 'Revisi') {
      filtered = filtered.filter(item => item.status === 'Revisi' || item.status === 'Perlu Revisi');
    }
  }

  if (keyword) {
    filtered = filtered.filter(item => 
      (item.hari_tanggal && item.hari_tanggal.toLowerCase().includes(keyword)) ||
      (item.rencana_kegiatan && item.rencana_kegiatan.toLowerCase().includes(keyword)) ||
      (item.progres_input && item.progres_input.toLowerCase().includes(keyword)) ||
      (item.progres_luaran && item.progres_luaran.toLowerCase().includes(keyword)) ||
      (item.catatan_dpl && item.catatan_dpl.toLowerCase().includes(keyword))
    );
  }

  document.getElementById('count-harian-text').innerText = `Menampilkan ${filtered.length} dari ${state.harian.length} kegiatan`;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" class="p-6 text-center text-slate-400">Tidak ada data kegiatan yang cocok dengan filter.</td></tr>`;
    return;
  }

  filtered.forEach((row, idx) => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 transition border-b border-slate-100';

    // Format media column
    let mediaHtml = '<span class="text-slate-300">-</span>';
    if (row.gambar && row.video) {
      mediaHtml = `
        <div class="flex items-center justify-center gap-1.5">
          <img src="${row.gambar}" class="media-thumb" onclick="openMediaViewer('image', '${row.gambar}', '${row.hari_tanggal}')" title="Perbesar Foto">
          <span class="video-badge" onclick="openMediaViewer('video', '${row.video}', '${row.hari_tanggal}')" title="Putar Video"><i class="fa-solid fa-play"></i></span>
        </div>`;
    } else if (row.gambar) {
      mediaHtml = `<img src="${row.gambar}" class="media-thumb mx-auto" onclick="openMediaViewer('image', '${row.gambar}', '${row.hari_tanggal}')" title="Perbesar Foto">`;
    } else if (row.video) {
      mediaHtml = `<span class="video-badge mx-auto" onclick="openMediaViewer('video', '${row.video}', '${row.hari_tanggal}')" title="Putar Video"><i class="fa-solid fa-play"></i> Video</span>`;
    }

    tr.innerHTML = `
      <td class="px-3 py-2.5 text-center font-bold text-slate-600">${row.no || (idx + 1)}</td>
      <td class="px-3 py-2.5 whitespace-nowrap text-slate-500 font-medium">${row.minggu}</td>
      <td class="px-3 py-2.5 whitespace-nowrap font-semibold text-slate-800">${row.hari_tanggal}</td>
      <td class="px-4 py-2.5 text-slate-700 leading-snug">${row.rencana_kegiatan}</td>
      <td class="px-4 py-2.5 text-slate-600 text-[11px] leading-snug">${row.progres_input}</td>
      <td class="px-4 py-2.5 text-emerald-800 font-medium text-[11px] leading-snug">${row.progres_luaran}</td>
      <td class="px-3 py-2.5 text-center whitespace-nowrap">${mediaHtml}</td>
      <td class="px-4 py-2.5 text-slate-500 italic text-[11px] leading-snug">${row.catatan_dpl || '-'}</td>
      <td class="px-3 py-2.5 text-center whitespace-nowrap">
        ${getStatusBadge(row.status)}
      </td>
      <td class="px-3 py-2.5 text-center whitespace-nowrap">
        <div class="flex items-center justify-center gap-1.5">
          <button onclick="openEditHarianModal('${row.id}')" class="p-1 rounded text-sky-600 hover:bg-sky-50 transition" title="Edit Data & Media">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button onclick="deleteHarianItem('${row.id}')" class="p-1 rounded text-rose-600 hover:bg-rose-50 transition" title="Hapus Hari">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function handleFotoFileSelect(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64Data = e.target.result;
      document.getElementById('form-harian-gambar').value = base64Data;
      document.getElementById('preview-foto-img').src = base64Data;
      document.getElementById('preview-foto-container').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  }
}

function clearFotoPreview() {
  document.getElementById('form-harian-file-foto').value = '';
  document.getElementById('form-harian-gambar').value = '';
  document.getElementById('preview-foto-container').classList.add('hidden');
}

function openAddHarianModal() {
  document.getElementById('modal-harian-title').innerText = 'Tambah Laporan Kegiatan Harian Baru';
  document.getElementById('form-harian-id').value = '';
  document.getElementById('form-harian-minggu').value = 'Minggu 1';
  document.getElementById('form-harian-tanggal').value = '';
  document.getElementById('form-harian-kegiatan').value = '';
  document.getElementById('form-harian-input').value = '';
  document.getElementById('form-harian-luaran').value = '';
  document.getElementById('form-harian-gambar').value = '';
  document.getElementById('form-harian-video').value = '';
  document.getElementById('form-harian-catatan').value = 'Progres tervalidasi oleh DPL.';
  document.getElementById('form-harian-status').value = 'Disetujui';
  document.getElementById('form-harian-paraf').checked = true;

  clearFotoPreview();
  openModal('modal-harian');
}

function openEditHarianModal(id) {
  const item = state.harian.find(h => String(h.id) === String(id));
  if (!item) return;

  document.getElementById('modal-harian-title').innerText = `Edit Laporan: ${item.hari_tanggal}`;
  document.getElementById('form-harian-id').value = item.id;
  document.getElementById('form-harian-minggu').value = item.minggu;
  document.getElementById('form-harian-tanggal').value = item.hari_tanggal;
  document.getElementById('form-harian-kegiatan').value = item.rencana_kegiatan;
  document.getElementById('form-harian-input').value = item.progres_input;
  document.getElementById('form-harian-luaran').value = item.progres_luaran;
  document.getElementById('form-harian-gambar').value = item.gambar || '';
  document.getElementById('form-harian-video').value = item.video || '';
  document.getElementById('form-harian-catatan').value = item.catatan_dpl || '';
  document.getElementById('form-harian-status').value = item.status || 'Disetujui';
  document.getElementById('form-harian-paraf').checked = item.paraf_dpl !== false;

  if (item.gambar) {
    document.getElementById('preview-foto-img').src = item.gambar;
    document.getElementById('preview-foto-container').classList.remove('hidden');
  } else {
    clearFotoPreview();
  }

  openModal('modal-harian');
}

async function saveHarianForm(e) {
  e.preventDefault();
  const id = document.getElementById('form-harian-id').value;
  const payload = {
    minggu: document.getElementById('form-harian-minggu').value,
    hari_tanggal: document.getElementById('form-harian-tanggal').value,
    rencana_kegiatan: document.getElementById('form-harian-kegiatan').value,
    progres_input: document.getElementById('form-harian-input').value,
    progres_luaran: document.getElementById('form-harian-luaran').value,
    gambar: document.getElementById('form-harian-gambar').value,
    video: document.getElementById('form-harian-video').value,
    catatan_dpl: document.getElementById('form-harian-catatan').value,
    status: document.getElementById('form-harian-status').value,
    paraf_dpl: document.getElementById('form-harian-paraf').checked
  };

  try {
    let res;
    if (id) {
      res = await fetch(`/api/harian/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      payload.no = state.harian.length + 1;
      res = await fetch('/api/harian', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (res.ok) {
      showToast('Laporan harian & media berhasil disimpan!', 'success');
      closeModal('modal-harian');
      await loadAllData();
    } else {
      showToast('Gagal menyimpan data', 'error');
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan', 'error');
  }
}

async function deleteHarianItem(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus catatan hari ini?')) return;
  try {
    const res = await fetch(`/api/harian/${id}`, { method: 'DELETE' });
    if (res.ok) {
      showToast('Data kegiatan berhasil dihapus', 'success');
      await loadAllData();
    }
  } catch (e) {
    showToast('Gagal menghapus data', 'error');
  }
}

// ==================== MEDIA VIEWER (LIGHTBOX & PLAYER) ====================
function openMediaViewer(type, src, title) {
  document.getElementById('media-viewer-title').innerText = `Dokumentasi: ${title}`;
  const imgCont = document.getElementById('media-viewer-img-container');
  const vidCont = document.getElementById('media-viewer-video-container');
  const imgElem = document.getElementById('media-viewer-img');
  const vidElem = document.getElementById('media-viewer-video');
  const iframeElem = document.getElementById('media-viewer-iframe');

  imgCont.classList.add('hidden');
  vidCont.classList.add('hidden');
  iframeElem.classList.add('hidden');
  vidElem.pause();

  if (type === 'image') {
    imgElem.src = src;
    imgCont.classList.remove('hidden');
  } else if (type === 'video') {
    vidCont.classList.remove('hidden');
    if (src.includes('youtube.com') || src.includes('youtu.be')) {
      let ytEmbed = src;
      if (src.includes('watch?v=')) {
        ytEmbed = src.replace('watch?v=', 'embed/');
      } else if (src.includes('youtu.be/')) {
        ytEmbed = src.replace('youtu.be/', 'www.youtube.com/embed/');
      }
      iframeElem.src = ytEmbed;
      iframeElem.classList.remove('hidden');
      vidElem.classList.add('hidden');
    } else {
      vidElem.src = src;
      vidElem.classList.remove('hidden');
      vidElem.play().catch(() => {});
    }
  }

  openModal('modal-media-viewer');
}

// ==================== LAPORAN MINGGUAN ====================
function renderMingguanCards() {
  const container = document.getElementById('cards-mingguan-container');
  if (!container || !state.mingguan) return;
  container.innerHTML = '';

  state.mingguan.forEach((m, idx) => {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-xl border border-slate-200 p-5 shadow-sm card-hover flex flex-col justify-between';

    // Media thumbnails in weekly card
    let mediaSection = '';
    if (m.gambar || m.video) {
      mediaSection = `<div class="flex items-center gap-2 pt-2 border-t border-slate-100">`;
      if (m.gambar) {
        mediaSection += `<img src="${m.gambar}" class="media-thumb" onclick="openMediaViewer('image', '${m.gambar}', '${m.minggu_ke}')" title="Foto Dokumentasi Minggu Ini">`;
      }
      if (m.video) {
        mediaSection += `<span class="video-badge" onclick="openMediaViewer('video', '${m.video}', '${m.minggu_ke}')"><i class="fa-solid fa-play"></i> Video Dokumentasi</span>`;
      }
      mediaSection += `</div>`;
    }

    card.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between pb-2 border-b border-slate-100">
          <span class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">${m.minggu_ke}</span>
          <span class="text-xs text-slate-500 font-medium">${m.jam_praktik || 40} Jam Kerja</span>
        </div>
        <h4 class="font-bold text-slate-800 text-sm leading-snug">${m.tema}</h4>
        
        <div class="space-y-1.5 text-xs">
          <div>
            <span class="text-slate-400 font-semibold block text-[10px] uppercase">Rekapitulasi Luaran Pokok:</span>
            <p class="text-slate-700 line-clamp-3">${m.rekap_output}</p>
          </div>
          <div>
            <span class="text-slate-400 font-semibold block text-[10px] uppercase">Catatan DPL (Ibu Eka Susilowati):</span>
            <p class="text-emerald-900 italic line-clamp-2">${m.catatan_dpl || 'Telah dievaluasi.'}</p>
          </div>
        </div>

        ${mediaSection}
      </div>

      <div class="pt-4 border-t border-slate-100 flex items-center justify-between mt-4">
        <div class="flex items-center gap-2">
          <button onclick="openEditMingguanModal('${m.id}')" class="text-xs font-semibold text-sky-600 hover:text-sky-800" title="Edit Catatan & Media">
            <i class="fa-solid fa-pen-to-square"></i> Edit
          </button>
          <button onclick="printLaporanMingguanPDF('${m.id}')" class="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1" title="Cetak Rekap Minggu Ini">
            <i class="fa-solid fa-file-pdf"></i> PDF
          </button>
        </div>
        <span class="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">${m.nilai || 'A'}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

function openEditMingguanModal(id) {
  const item = state.mingguan.find(m => String(m.id) === String(id));
  if (!item) return;

  document.getElementById('modal-mingguan-title').innerText = `Edit Rekapitulasi: ${item.minggu_ke}`;
  document.getElementById('form-mingguan-id').value = item.id;
  document.getElementById('form-mingguan-tema').value = item.tema;
  document.getElementById('form-mingguan-luaran').value = item.rekap_output;
  document.getElementById('form-mingguan-gambar').value = item.gambar || '';
  document.getElementById('form-mingguan-video').value = item.video || '';
  document.getElementById('form-mingguan-catatan').value = item.catatan_dpl || '';
  document.getElementById('form-mingguan-nilai').value = item.nilai || 'A (Sangat Baik)';
  document.getElementById('form-mingguan-status').value = item.status || 'Disetujui DPL';

  openModal('modal-mingguan');
}

async function saveMingguanForm(e) {
  e.preventDefault();
  const id = document.getElementById('form-mingguan-id').value;
  const payload = {
    tema: document.getElementById('form-mingguan-tema').value,
    rekap_output: document.getElementById('form-mingguan-luaran').value,
    gambar: document.getElementById('form-mingguan-gambar').value,
    video: document.getElementById('form-mingguan-video').value,
    catatan_dpl: document.getElementById('form-mingguan-catatan').value,
    nilai: document.getElementById('form-mingguan-nilai').value,
    status: document.getElementById('form-mingguan-status').value
  };

  try {
    const res = await fetch(`/api/mingguan/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      showToast('Rekap mingguan & media berhasil diperbarui!', 'success');
      closeModal('modal-mingguan');
      await loadAllData();
    }
  } catch (err) {
    showToast('Gagal menyimpan rekap mingguan', 'error');
  }
}

// ==================== CETAK PDF & EXPORT ENGINE ====================
function printCurrentLaporanPDF() {
  if (state.currentLaporanTab === 'mingguan') {
    printLaporanMingguanPDF();
  } else {
    printLaporanHarianPDF();
  }
}

function printLaporanHarianPDF() {
  const container = document.getElementById('print-table-container');
  const docTitle = document.getElementById('print-doc-title');
  if (!container) return;

  const filterMinggu = document.getElementById('filter-minggu')?.value || 'all';
  let filtered = [...state.harian];
  if (filterMinggu !== 'all') {
    filtered = filtered.filter(item => item.minggu === filterMinggu);
    docTitle.innerText = `JURNAL & BUKU LOG HARIAN PRAKTIK KERJA LAPANGAN (${filterMinggu.toUpperCase()})`;
  } else {
    docTitle.innerText = 'JURNAL & BUKU LOG AKTIVITAS HARIAN PRAKTIK KERJA LAPANGAN (PKL)';
  }

  let tableHtml = `
    <table style="width: 100%; border-collapse: collapse; font-size: 8.5pt;">
      <thead>
        <tr style="background-color: #f2f2f2; text-align: center;">
          <th style="border: 1px solid #000; padding: 4px; width: 4%;">No</th>
          <th style="border: 1px solid #000; padding: 4px; width: 14%;">Hari & Tanggal</th>
          <th style="border: 1px solid #000; padding: 4px; width: 28%;">Rencana / Kegiatan Pekerjaan</th>
          <th style="border: 1px solid #000; padding: 4px; width: 20%;">Progres Input (Alat/Bahan)</th>
          <th style="border: 1px solid #000; padding: 4px; width: 20%;">Progres Luaran (Output)</th>
          <th style="border: 1px solid #000; padding: 4px; width: 14%;">Catatan & Paraf DPL</th>
        </tr>
      </thead>
      <tbody>
  `;

  filtered.forEach((row, i) => {
    let mediaNote = '';
    if (row.gambar && row.video) mediaNote = '<br><small><em>[Foto & Video Terlampir]</em></small>';
    else if (row.gambar) mediaNote = '<br><small><em>[Foto Terlampir]</em></small>';
    else if (row.video) mediaNote = '<br><small><em>[Video Terlampir]</em></small>';

        let statusSign = '✓ Disetujui';
        if (row.status === 'Diajukan') statusSign = '↗ Diajukan (Menunggu Paraf)';
        else if (row.status === 'Revisi' || row.status === 'Perlu Revisi') statusSign = '⚠ Perlu Revisi';
        else if (row.status === 'Pending' || row.status === 'Pending Review') statusSign = '⏳ Pending Review';

        tableHtml += `
          <tr>
            <td style="border: 1px solid #000; padding: 4px; text-align: center;">${row.no || (i + 1)}</td>
            <td style="border: 1px solid #000; padding: 4px;"><strong>${row.hari_tanggal}</strong></td>
            <td style="border: 1px solid #000; padding: 4px;">${row.rencana_kegiatan}${mediaNote}</td>
            <td style="border: 1px solid #000; padding: 4px;">${row.progres_input}</td>
            <td style="border: 1px solid #000; padding: 4px;">${row.progres_luaran}</td>
            <td style="border: 1px solid #000; padding: 4px; text-align: center;">${statusSign}<br><small style="font-size: 7pt;">Ibu Eka Susilowati, S.Si, M.Sc.</small></td>
          </tr>
        `;
  });

  tableHtml += `</tbody></table>`;
  container.innerHTML = tableHtml;

  // Trigger html2pdf export or browser print
  generatePDF('Laporan_Harian_PKL_Mohammad_Asngad.pdf');
}

function printLaporanMingguanPDF(specificWeekId = null) {
  const container = document.getElementById('print-table-container');
  const docTitle = document.getElementById('print-doc-title');
  if (!container) return;

  docTitle.innerText = 'LEMBAR REKAPITULASI MINGGUAN & EVALUASI MONITORING DPL';

  let list = [...state.mingguan];
  if (specificWeekId) {
    list = list.filter(w => String(w.id) === String(specificWeekId));
  }

  let tableHtml = `
    <table style="width: 100%; border-collapse: collapse; font-size: 9pt;">
      <thead>
        <tr style="background-color: #f2f2f2; text-align: center;">
          <th style="border: 1px solid #000; padding: 5px; width: 12%;">Minggu Ke-</th>
          <th style="border: 1px solid #000; padding: 5px; width: 28%;">Tema / Fokus Kegiatan</th>
          <th style="border: 1px solid #000; padding: 5px; width: 32%;">Rekapitulasi Luaran Pokok</th>
          <th style="border: 1px solid #000; padding: 5px; width: 16%;">Evaluasi & Masukan DPL</th>
          <th style="border: 1px solid #000; padding: 5px; width: 12%;">Nilai & Paraf</th>
        </tr>
      </thead>
      <tbody>
  `;

  list.forEach(w => {
    tableHtml += `
      <tr>
        <td style="border: 1px solid #000; padding: 6px; text-align: center;"><strong>${w.minggu_ke}</strong><br><small>(40 Jam)</small></td>
        <td style="border: 1px solid #000; padding: 6px;"><strong>${w.tema}</strong></td>
        <td style="border: 1px solid #000; padding: 6px;">${w.rekap_output}</td>
        <td style="border: 1px solid #000; padding: 6px; font-style: italic;">${w.catatan_dpl || 'Sesuai timeline.'}</td>
        <td style="border: 1px solid #000; padding: 6px; text-align: center;"><strong>${w.nilai || 'A'}</strong><br><small>✓ Disetujui</small></td>
      </tr>
    `;
  });

  tableHtml += `</tbody></table>`;
  container.innerHTML = tableHtml;

  generatePDF('Rekap_Mingguan_PKL_Mohammad_Asngad.pdf');
}

function generatePDF(filename) {
  const element = document.getElementById('pdf-print-area');
  element.style.display = 'block';

  showToast('Memproses file PDF resmi...', 'info');

  const opt = {
    margin: [8, 10, 8, 10],
    filename: filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
  };

  if (typeof html2pdf !== 'undefined') {
    html2pdf().set(opt).from(element).save().then(() => {
      element.style.display = 'none';
      showToast('File PDF berhasil diunduh!', 'success');
    }).catch(err => {
      console.warn('html2pdf fallback to window.print', err);
      window.print();
      element.style.display = 'none';
    });
  } else {
    window.print();
    element.style.display = 'none';
  }
}

// ==================== LAPORAN AKHIR ====================
function renderLaporanAkhir() {
  if (!state.akhir) return;
  const a = state.akhir;

  document.getElementById('akhir-judul').innerText = a.judul;
  document.getElementById('akhir-status').innerText = a.status_penyusunan;
  document.getElementById('akhir-nilai-instansi').innerText = a.nilai_instansi;

  const babList = document.getElementById('akhir-bab-list');
  babList.innerHTML = '';

  a.bab.forEach(b => {
    const div = document.createElement('div');
    div.className = 'p-3 rounded-xl border border-slate-100 bg-slate-50/60 flex items-center justify-between text-xs';
    div.innerHTML = `
      <div>
        <p class="font-bold text-slate-800">${b.nomor}: ${b.judul}</p>
        <p class="text-slate-500 text-[11px] mt-0.5">${b.sub_bab.join(' • ')}</p>
      </div>
      <span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] whitespace-nowrap">
        ${b.status}
      </span>
    `;
    babList.appendChild(div);
  });
}

// ==================== MASTER DATA ====================
function switchMasterTab(type) {
  state.currentMasterTab = type;
  ['dpl', 'fokus', 'periode'].forEach(t => {
    const btn = document.getElementById(`mastertab-${t}`);
    if (t === type) {
      btn.className = 'px-3 py-1.5 rounded-lg bg-emerald-700 text-white transition';
    } else {
      btn.className = 'px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
    }
  });
  renderMasterTable();
}

function renderMasterTable() {
  const thead = document.getElementById('master-thead');
  const tbody = document.getElementById('master-tbody');
  if (!thead || !tbody || !state.master) return;

  thead.innerHTML = '';
  tbody.innerHTML = '';

  const type = state.currentMasterTab;

  if (type === 'dpl') {
    thead.innerHTML = `
      <tr>
        <th class="px-4 py-3">Nama Pembimbing</th>
        <th class="px-4 py-3">NIDN / NIP</th>
        <th class="px-4 py-3">Jabatan / Peran</th>
        <th class="px-4 py-3">Instansi / Unit</th>
        <th class="px-4 py-3">Kontak</th>
      </tr>
    `;

    const dplList = state.master.dpl || [];
    const plList = state.master.pembimbing_lapangan || [];
    
    dplList.forEach(d => {
      tbody.innerHTML += `
        <tr>
          <td class="px-4 py-3 font-bold text-emerald-800">${d.nama}</td>
          <td class="px-4 py-3">${d.nidn}</td>
          <td class="px-4 py-3 font-semibold text-slate-700">${d.jabatan}</td>
          <td class="px-4 py-3">${d.fakultas}</td>
          <td class="px-4 py-3">${d.kontak || '-'}</td>
        </tr>
      `;
    });

    plList.forEach(p => {
      tbody.innerHTML += `
        <tr>
          <td class="px-4 py-3 font-bold text-slate-800">${p.nama}</td>
          <td class="px-4 py-3">${p.nip}</td>
          <td class="px-4 py-3 font-semibold text-slate-700">${p.jabatan}</td>
          <td class="px-4 py-3">${p.instansi}</td>
          <td class="px-4 py-3">${p.kontak || '-'}</td>
        </tr>
      `;
    });

  } else if (type === 'fokus') {
    thead.innerHTML = `
      <tr>
        <th class="px-4 py-3">Kode</th>
        <th class="px-4 py-3">Fokus Kompetensi Network Struktural</th>
        <th class="px-4 py-3">Kategori</th>
        <th class="px-4 py-3">Status Kurikulum</th>
      </tr>
    `;
    (state.master.fokus_kompetensi || []).forEach(f => {
      tbody.innerHTML += `
        <tr>
          <td class="px-4 py-3 font-bold text-slate-600">${f.kode}</td>
          <td class="px-4 py-3 font-semibold text-slate-800">${f.nama}</td>
          <td class="px-4 py-3"><span class="px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium">${f.kategori}</span></td>
          <td class="px-4 py-3 text-emerald-700 font-bold"><i class="fa-solid fa-check"></i> Wajib PKL</td>
        </tr>
      `;
    });
  } else if (type === 'periode') {
    thead.innerHTML = `
      <tr>
        <th class="px-4 py-3">Minggu Ke-</th>
        <th class="px-4 py-3">Rentang Tanggal</th>
        <th class="px-4 py-3">Fokus Sasaran Praktik</th>
        <th class="px-4 py-3 text-center">Beban Jam</th>
      </tr>
    `;
    (state.master.periode_minggu || []).forEach(p => {
      tbody.innerHTML += `
        <tr>
          <td class="px-4 py-3 font-bold text-emerald-800">${p.minggu}</td>
          <td class="px-4 py-3 font-medium text-slate-700">${p.rentang}</td>
          <td class="px-4 py-3 text-slate-800">${p.fokus}</td>
          <td class="px-4 py-3 text-center font-bold">40 Jam</td>
        </tr>
      `;
    });
  }
}

// ==================== CSV EXPORT & DOWNLOADS ====================
function exportHarianToCSV() {
  if (!state.harian || state.harian.length === 0) return;

  const headers = ['No', 'Minggu', 'Hari & Tanggal', 'Rencana Kegiatan', 'Progres Input', 'Progres Luaran', 'Foto Lampiran', 'Video Lampiran', 'Catatan DPL', 'Status'];
  const rows = state.harian.map((h, i) => [
    h.no || (i + 1),
    `"${h.minggu}"`,
    `"${h.hari_tanggal}"`,
    `"${(h.rencana_kegiatan || '').replace(/"/g, '""')}"`,
    `"${(h.progres_input || '').replace(/"/g, '""')}"`,
    `"${(h.progres_luaran || '').replace(/"/g, '""')}"`,
    `"${(h.gambar || '').replace(/"/g, '""')}"`,
    `"${(h.video || '').replace(/"/g, '""')}"`,
    `"${(h.catatan_dpl || '').replace(/"/g, '""')}"`,
    `"${h.status}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Laporan_Harian_PKL_Mohammad_Asngad_${new Date().toISOString().slice(0,10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('File CSV berhasil diunduh!', 'success');
}

function downloadProposalWord() {
  alert('Dokumen Proposal dan Naskah PKL tersimpan di folder kerja D:\\PKL:\n\n1. Proposal_PKL_Mohammad_Asngad_Network_Struktural_LPTNU.docx\n2. Draf_Tabel_Kegiatan_Harian_dan_Monitoring_DPL_PKL_Eka_Susilowati.docx\n\nAnda dapat membuka atau mencetaknya langsung dari komputer.');
}

// ==================== MODAL UTILS ====================
function openModal(id) {
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
  if (id === 'modal-media-viewer') {
    const vid = document.getElementById('media-viewer-video');
    if (vid) vid.pause();
    const iframe = document.getElementById('media-viewer-iframe');
    if (iframe) iframe.src = '';
  }
}

function openEditProfileModal() {
  if (!state.profile) return;
  document.getElementById('prof-input-nama').value = state.profile.nama;
  document.getElementById('prof-input-nim').value = state.profile.nim;
  document.getElementById('prof-input-kontak').value = state.profile.kontak;
  document.getElementById('prof-input-email').value = state.profile.email;
  document.getElementById('prof-input-dpl').value = state.profile.dpl_nama;
  document.getElementById('prof-input-pl').value = state.profile.pembimbing_lapangan;

  openModal('modal-profile');
}

async function saveProfileForm(e) {
  e.preventDefault();
  const payload = {
    nama: document.getElementById('prof-input-nama').value,
    nim: document.getElementById('prof-input-nim').value,
    kontak: document.getElementById('prof-input-kontak').value,
    email: document.getElementById('prof-input-email').value,
    dpl_nama: document.getElementById('prof-input-dpl').value,
    pembimbing_lapangan: document.getElementById('prof-input-pl').value
  };

  try {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      showToast('Profil berhasil diperbarui!', 'success');
      closeModal('modal-profile');
      await loadAllData();
    }
  } catch (err) {
    showToast('Gagal menyimpan profil', 'error');
  }
}

function openFirebaseModal() {
  openCloudIntegrationModal();
}

function openCloudIntegrationModal() {
  openModal('modal-cloud-integration');
  checkCloudStatus();
}

async function triggerCloudSync() {
  const btn = document.getElementById('btn-sync-cloud');
  const spinIcon = document.getElementById('icon-sync-spin');
  const resultBox = document.getElementById('sync-result-box');

  if (spinIcon) spinIcon.classList.add('fa-spin');
  if (btn) btn.disabled = true;
  if (resultBox) {
    resultBox.classList.remove('hidden');
    resultBox.innerText = 'Mengirim data ke Cloud Firestore...';
  }

  try {
    const res = await fetch('/api/cloud/sync', { method: 'POST' });
    const data = await res.json();

    if (data.success) {
      if (resultBox) {
        resultBox.className = 'p-2.5 rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-xs font-mono text-emerald-300';
        resultBox.innerText = `✔ ${data.message} (${data.details?.countHarian || 54} Laporan Harian & ${data.details?.countMingguan || 9} Rekap Mingguan tersinkronkan)`;
      }
      showToast('Sinkronisasi Cloud Firestore Berhasil!', 'success');
      await checkCloudStatus();
    } else {
      if (resultBox) {
        resultBox.className = 'p-2.5 rounded-lg bg-amber-950/80 border border-amber-500/50 text-xs font-mono text-amber-300';
        resultBox.innerText = `ℹ️ ${data.message || 'Firebase belum aktif. Berjalan dalam mode Hybrid Local Storage.'}`;
      }
      showToast(data.message || 'Sinkronisasi lokal selesai', 'info');
    }
  } catch (err) {
    if (resultBox) {
      resultBox.className = 'p-2.5 rounded-lg bg-rose-950/80 border border-rose-500/50 text-xs font-mono text-rose-300';
      resultBox.innerText = `✘ Terjadi kesalahan: ${err.message}`;
    }
    showToast('Gagal memicu sinkronisasi', 'error');
  } finally {
    if (spinIcon) spinIcon.classList.remove('fa-spin');
    if (btn) btn.disabled = false;
  }
}

function copyDeployCommand() {
  navigator.clipboard.writeText('npm run deploy:all').then(() => {
    showToast('Perintah "npm run deploy:all" disalin ke clipboard!', 'success');
  }).catch(() => {
    showToast('Silakan salin: npm run deploy:all', 'info');
  });
}

function saveFirebaseSettings() {
  const pId = document.getElementById('fb-project-id').value;
  if (pId) {
    localStorage.setItem('firebase_project_id', pId);
    showToast(`Pengaturan Firebase disimpan: ${pId}`, 'success');
  }
  closeModal('modal-cloud-integration');
}

function openAddMasterModal() {
  alert('Gunakan form tambah untuk menambahkan data master baru.');
}

// ==================== TOAST NOTIFICATION ====================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const bg = type === 'success' ? 'bg-emerald-700' : type === 'error' ? 'bg-rose-700' : 'bg-slate-800';
  const icon = type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-info';

  toast.className = `${bg} text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-semibold transform transition-all duration-300 pointer-events-auto`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
