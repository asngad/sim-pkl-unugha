/**
 * Firebase Cloud Service & Hybrid Storage Engine
 * Laporan PKL LPTNU UNUGHA Cilacap
 */
const fs = require('fs');
const path = require('path');
const initialData = require('../data/initialData');

// Local database fallback file
const DB_FILE = path.join(__dirname, '../data/db.json');

// Default User Accounts for SIM-PKL UNUGHA
const defaultUsers = [
  {
    id: 'user-mhs',
    username: '23EO10053',
    alias: 'asngad',
    password: 'pkl2026',
    name: 'Mohammad Asngad',
    nim: '23EO10053',
    role: 'mahasiswa',
    roleName: 'Mahasiswa PKL',
    email: 'mohammad.asngad@unugha.ac.id',
    instansi: 'LPTNU UNUGHA Cilacap',
    avatar: 'MA'
  },
  {
    id: 'user-dpl',
    username: 'dpl',
    alias: 'eka',
    password: 'pkl2026',
    name: 'Eka Susilowati, S.Si, M.Sc.',
    nidn: '0628048801',
    role: 'dpl',
    roleName: 'Dosen Pembimbing Lapangan',
    email: 'ekasusilowati@unugha.ac.id',
    instansi: 'FMIKOM UNUGHA Cilacap',
    avatar: 'ES'
  },
  {
    id: 'user-pl',
    username: 'pl',
    alias: 'agun',
    password: 'pkl2026',
    name: 'Agun Nurul Widiantoro, S.Kom',
    nip: '198705122015011002',
    role: 'pembimbing_lapangan',
    roleName: 'Pembimbing Lapangan LPTNU',
    email: 'agun@lptnu.unugha.ac.id',
    instansi: 'LPTNU UNUGHA Cilacap',
    avatar: 'AW'
  },
  {
    id: 'user-admin',
    username: 'admin',
    alias: 'admin',
    password: 'admin2026',
    name: 'Admin FMIKOM UNUGHA',
    role: 'admin',
    roleName: 'Administrator Sistem',
    email: 'admin.fmikom@unugha.ac.id',
    instansi: 'FMIKOM UNUGHA',
    avatar: 'AD'
  }
];

let dbState = {
  harian: [...initialData.initialDailyReports],
  mingguan: [...initialData.initialWeeklyReports],
  profile: { ...initialData.initialProfile },
  master: { ...initialData.initialMasterData },
  akhir: { ...initialData.initialFinalReport },
  users: [...defaultUsers]
};

// Load existing db.json if present
if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    dbState = JSON.parse(raw);
    if (!dbState.users || !Array.isArray(dbState.users) || dbState.users.length === 0) {
      dbState.users = [...defaultUsers];
    }
  } catch (err) {
    console.warn('[Storage] Menggunakan initialData default');
  }
} else {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (e) {}
}

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf8');
  } catch (e) {
    // In serverless environments (e.g. Vercel read-only filesystem), this safely catches
  }
}

let firebaseApp = null;
let firestoreDb = null;
let isFirebaseActive = false;

// Attempt Firebase initialization if env variables exist
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.apiKey !== 'AIzaSyExampleKeyOnly') {
  try {
    const { initializeApp } = require('firebase/app');
    const { getFirestore } = require('firebase/firestore');
    firebaseApp = initializeApp(firebaseConfig);
    firestoreDb = getFirestore(firebaseApp);
    isFirebaseActive = true;
    console.log('✅ [Firebase] Berhasil terhubung ke Cloud Firebase Firestore');
  } catch (err) {
    console.warn('⚠️ [Firebase] Gagal inisialisasi SDK, beralih ke Hybrid Local Storage:', err.message);
    isFirebaseActive = false;
  }
} else {
  console.log('ℹ️ [Storage] Berjalan dalam mode Hybrid Local Storage (Kunci Firebase belum diatur di .env)');
}

module.exports = {
  isFirebaseConnected: () => isFirebaseActive,
  getFirebaseConfig: () => ({
    apiKey: firebaseConfig.apiKey || '',
    authDomain: firebaseConfig.authDomain || '',
    projectId: firebaseConfig.projectId || '',
    storageBucket: firebaseConfig.storageBucket || '',
    messagingSenderId: firebaseConfig.messagingSenderId || '',
    appId: firebaseConfig.appId || '',
    active: isFirebaseActive
  }),

  // Harian
  getHarian: async () => dbState.harian,
  addHarian: async (item) => {
    const id = item.id || `day-${Date.now()}`;
    const newItem = { ...item, id };
    dbState.harian.unshift(newItem);
    saveDb();
    return newItem;
  },
  updateHarian: async (id, updated) => {
    const idx = dbState.harian.findIndex(h => String(h.id) === String(id));
    if (idx !== -1) {
      dbState.harian[idx] = { ...dbState.harian[idx], ...updated };
      saveDb();
      return dbState.harian[idx];
    }
    return null;
  },
  deleteHarian: async (id) => {
    const initialLen = dbState.harian.length;
    dbState.harian = dbState.harian.filter(h => String(h.id) !== String(id));
    saveDb();
    return dbState.harian.length < initialLen;
  },

  // Mingguan
  getMingguan: async () => dbState.mingguan,
  updateMingguan: async (id, updated) => {
    const idx = dbState.mingguan.findIndex(m => String(m.id) === String(id));
    if (idx !== -1) {
      dbState.mingguan[idx] = { ...dbState.mingguan[idx], ...updated };
      saveDb();
      return dbState.mingguan[idx];
    }
    return null;
  },

  // Profile
  getProfile: async () => dbState.profile,
  updateProfile: async (updated) => {
    dbState.profile = { ...dbState.profile, ...updated };
    saveDb();
    return dbState.profile;
  },

  // Master Data
  getMaster: async () => dbState.master,
  addMasterItem: async (type, item) => {
    if (!dbState.master[type]) dbState.master[type] = [];
    const id = item.id || `${type}-${Date.now()}`;
    const newItem = { ...item, id };
    dbState.master[type].push(newItem);
    saveDb();
    return newItem;
  },
  updateMasterItem: async (type, id, updated) => {
    if (!dbState.master[type]) return null;
    const idx = dbState.master[type].findIndex(item => String(item.id) === String(id));
    if (idx !== -1) {
      dbState.master[type][idx] = { ...dbState.master[type][idx], ...updated };
      saveDb();
      return dbState.master[type][idx];
    }
    return null;
  },
  deleteMasterItem: async (type, id) => {
    if (!dbState.master[type]) return false;
    const initLen = dbState.master[type].length;
    dbState.master[type] = dbState.master[type].filter(item => String(item.id) !== String(id));
    saveDb();
    return dbState.master[type].length < initLen;
  },

  // Laporan Akhir
  getLaporanAkhir: async () => dbState.akhir,
  updateLaporanAkhir: async (updated) => {
    dbState.akhir = { ...dbState.akhir, ...updated };
    saveDb();
    return dbState.akhir;
  },

  // Reset to default
  resetData: async () => {
    dbState = {
      harian: [...initialData.initialDailyReports],
      mingguan: [...initialData.initialWeeklyReports],
      profile: { ...initialData.initialProfile },
      master: { ...initialData.initialMasterData },
      akhir: { ...initialData.initialFinalReport },
      users: [...defaultUsers]
    };
    saveDb();
    return true;
  },

  // Authentication & Users
  getUsers: async () => {
    return (dbState.users || defaultUsers).map(u => {
      const { password, ...safe } = u;
      return safe;
    });
  },

  login: async (username, password) => {
    const list = dbState.users || defaultUsers;
    const uMatch = String(username || '').toLowerCase().trim();
    const pMatch = String(password || '').trim();

    const user = list.find(u => 
      (u.username && u.username.toLowerCase() === uMatch) ||
      (u.alias && u.alias.toLowerCase() === uMatch) ||
      (u.nim && u.nim.toLowerCase() === uMatch) ||
      (u.email && u.email.toLowerCase() === uMatch)
    );

    if (!user) {
      return { success: false, error: 'Username atau NIM tidak terdaftar dalam sistem SIM-PKL' };
    }

    if (user.password !== pMatch) {
      return { success: false, error: 'Password yang Anda masukkan tidak sesuai' };
    }

    const { password: _, ...safeUser } = user;
    return {
      success: true,
      user: safeUser,
      token: `sim_pkl_${user.role}_${Date.now()}`
    };
  },

  quickLogin: async (role) => {
    const list = dbState.users || defaultUsers;
    const rMatch = String(role || '').toLowerCase().trim();
    const user = list.find(u => u.role.toLowerCase() === rMatch) || list[0];

    const { password: _, ...safeUser } = user;
    return {
      success: true,
      user: safeUser,
      token: `sim_pkl_${user.role}_${Date.now()}`
    };
  },

  register: async (userData) => {
    if (!dbState.users) dbState.users = [...defaultUsers];
    const nimTrim = String(userData.nim || '').trim();
    const namaTrim = String(userData.nama || '').trim();

    if (!nimTrim || !namaTrim || !userData.password) {
      return { success: false, error: 'Nama, NIM, dan Password wajib diisi' };
    }

    const existing = dbState.users.find(u => 
      (u.nim && u.nim.toLowerCase() === nimTrim.toLowerCase()) ||
      (u.username && u.username.toLowerCase() === nimTrim.toLowerCase())
    );

    if (existing) {
      return { success: false, error: `Mahasiswa dengan NIM ${nimTrim} sudah terdaftar. Silakan login.` };
    }

    const initials = namaTrim.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
    const newUser = {
      id: `user-${Date.now()}`,
      username: nimTrim,
      alias: namaTrim.toLowerCase().replace(/\s+/g, ''),
      password: String(userData.password).trim(),
      name: namaTrim,
      nim: nimTrim,
      role: 'mahasiswa',
      roleName: 'Mahasiswa PKL',
      email: userData.email || '',
      kontak: userData.kontak || '',
      dpl_nama: userData.dpl_nama || 'Eka Susilowati, S.Si, M.Sc.',
      instansi: userData.instansi || 'LPTNU UNUGHA Cilacap',
      avatar: initials || 'MA'
    };

    dbState.users.push(newUser);
    saveDb();

    const { password: _, ...safeUser } = newUser;
    return {
      success: true,
      message: 'Pendaftaran akun berhasil! Anda kini dapat masuk ke SIM-PKL.',
      user: safeUser,
      token: `sim_pkl_mahasiswa_${Date.now()}`
    };
  },

  resetPassword: async (identifier, newPassword) => {
    if (!dbState.users) dbState.users = [...defaultUsers];
    const idTrim = String(identifier || '').toLowerCase().trim();
    const passTrim = String(newPassword || '').trim();

    if (!idTrim || !passTrim) {
      return { success: false, error: 'NIM/Username dan Password Baru wajib diisi' };
    }

    const idx = dbState.users.findIndex(u =>
      (u.username && u.username.toLowerCase() === idTrim) ||
      (u.alias && u.alias.toLowerCase() === idTrim) ||
      (u.nim && u.nim.toLowerCase() === idTrim) ||
      (u.email && u.email.toLowerCase() === idTrim)
    );

    if (idx === -1) {
      return { success: false, error: 'Akun dengan NIM/Username tersebut tidak ditemukan dalam sistem' };
    }

    dbState.users[idx].password = passTrim;
    saveDb();

    return {
      success: true,
      message: `Password akun ${dbState.users[idx].name} berhasil diperbarui! Silakan login kembali dengan password baru.`
    };
  },

  // Automated Cloud Firestore Sync
  syncToFirestore: async () => {
    if (!isFirebaseActive || !firestoreDb) {
      return {
        success: false,
        active: false,
        message: 'Firebase belum terhubung. Pastikan FIREBASE_API_KEY dan PROJECT_ID telah diisi di .env'
      };
    }
    try {
      const { doc, setDoc } = require('firebase/firestore');
      for (const item of dbState.harian) {
        await setDoc(doc(firestoreDb, 'harian', String(item.id)), item);
      }
      for (const w of dbState.mingguan) {
        await setDoc(doc(firestoreDb, 'mingguan', String(w.id)), w);
      }
      await setDoc(doc(firestoreDb, 'profile', 'main'), dbState.profile);
      await setDoc(doc(firestoreDb, 'master', 'data'), dbState.master);
      await setDoc(doc(firestoreDb, 'akhir', 'data'), dbState.akhir);
      return {
        success: true,
        active: true,
        countHarian: dbState.harian.length,
        countMingguan: dbState.mingguan.length,
        timestamp: new Date().toISOString()
      };
    } catch (err) {
      return { success: false, error: err.message };
    }
  }
};
