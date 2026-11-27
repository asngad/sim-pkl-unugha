const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const storage = require('./services/firebase');

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Upload Media Endpoint
app.post('/api/upload', (req, res) => {
  try {
    const { base64Data, filename } = req.body;
    if (!base64Data) return res.status(400).json({ error: 'Tidak ada data file' });
    
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: 'Format data base64 tidak valid' });
    }
    
    const mime = matches[1];
    let ext = 'jpg';
    if (mime.includes('png')) ext = 'png';
    else if (mime.includes('gif')) ext = 'gif';
    else if (mime.includes('webp')) ext = 'webp';
    else if (mime.includes('mp4')) ext = 'mp4';
    else if (mime.includes('webm')) ext = 'webm';
    
    const cleanFilename = `doc_${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
    const filePath = path.join(__dirname, 'public', 'uploads', cleanFilename);
    const buffer = Buffer.from(matches[2], 'base64');
    
    require('fs').writeFileSync(filePath, buffer);
    res.json({ success: true, url: `/uploads/${cleanFilename}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== API ROUTES ====================

// Authentication Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    let result;
    if (role) {
      result = await storage.quickLogin(role);
    } else {
      if (!username || !password) {
        return res.status(400).json({ success: false, error: 'NIM/Username dan Password wajib diisi' });
      }
      result = await storage.login(username, password);
    }

    if (result.success) {
      res.json(result);
    } else {
      res.status(401).json(result);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const result = await storage.register(req.body);
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { identifier, newPassword } = req.body;
    const result = await storage.resetPassword(identifier, newPassword);
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/auth/users', async (req, res) => {
  try {
    const users = await storage.getUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Status & Firebase Check
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    firebase: storage.getFirebaseConfig(),
    platform: process.env.VERCEL ? 'Vercel Serverless' : 'Local Node.js'
  });
});

// Cloud Triple-Integration Health Check (Cloudflare, Firebase, Vercel)
app.get('/api/cloud/status', (req, res) => {
  const isVercel = Boolean(process.env.VERCEL);
  const isCloudflare = Boolean(req.headers['cf-ray'] || req.headers['cf-connecting-ip'] || process.env.CLOUDFLARE_PAGES);
  const fbConfig = storage.getFirebaseConfig();

  res.json({
    timestamp: new Date().toISOString(),
    firebase: {
      active: fbConfig.active,
      projectId: fbConfig.projectId || 'Belum diatur (.env)',
      authDomain: fbConfig.authDomain || 'Belum diatur',
      status: fbConfig.active ? 'CONNECTED' : 'STANDBY_HYBRID'
    },
    vercel: {
      deployed: isVercel,
      environment: process.env.NODE_ENV || 'development',
      region: process.env.VERCEL_REGION || 'local-pc',
      status: isVercel ? 'ACTIVE_SERVERLESS' : 'LOCAL_READY'
    },
    cloudflare: {
      active: isCloudflare,
      edgeRay: req.headers['cf-ray'] || 'local-dev',
      edgeIp: req.headers['cf-connecting-ip'] || req.ip || '127.0.0.1',
      pagesConfigured: true,
      status: isCloudflare ? 'EDGE_ROUTED' : 'CONFIGURED_PAGES'
    }
  });
});

// 1-Click Automated Cloud Firestore Sync
app.post('/api/cloud/sync', async (req, res) => {
  try {
    const result = await storage.syncToFirestore();
    if (result.success) {
      res.json({
        success: true,
        message: 'Seluruh data laporan PKL (Harian, Mingguan, Master Data, Profil) berhasil disinkronkan ke Cloud Firestore!',
        details: result
      });
    } else {
      res.status(result.active === false ? 400 : 500).json({
        success: false,
        message: result.message || result.error || 'Sinkronisasi gagal',
        details: result
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Profile Routes
app.get('/api/profile', async (req, res) => {
  try {
    const profile = await storage.getProfile();
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/profile', async (req, res) => {
  try {
    const updated = await storage.updateProfile(req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Laporan Harian Routes
app.get('/api/harian', async (req, res) => {
  try {
    const list = await storage.getHarian();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/harian', async (req, res) => {
  try {
    const item = await storage.addHarian(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/harian/:id', async (req, res) => {
  try {
    const updated = await storage.updateHarian(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Data tidak ditemukan' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/harian/:id', async (req, res) => {
  try {
    const ok = await storage.deleteHarian(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Data tidak ditemukan' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Laporan Mingguan Routes
app.get('/api/mingguan', async (req, res) => {
  try {
    const list = await storage.getMingguan();
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/mingguan/:id', async (req, res) => {
  try {
    const updated = await storage.updateMingguan(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Data tidak ditemukan' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Laporan Akhir Routes
app.get('/api/akhir', async (req, res) => {
  try {
    const data = await storage.getLaporanAkhir();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/akhir', async (req, res) => {
  try {
    const updated = await storage.updateLaporanAkhir(req.body);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Master Data Routes
app.get('/api/master', async (req, res) => {
  try {
    const data = await storage.getMaster();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/master/:type', async (req, res) => {
  try {
    const item = await storage.addMasterItem(req.params.type, req.body);
    res.status(201).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/master/:type/:id', async (req, res) => {
  try {
    const updated = await storage.updateMasterItem(req.params.type, req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Data tidak ditemukan' });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/master/:type/:id', async (req, res) => {
  try {
    const ok = await storage.deleteMasterItem(req.params.type, req.params.id);
    if (!ok) return res.status(404).json({ error: 'Data tidak ditemukan' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset Data Route
app.post('/api/reset-data', async (req, res) => {
  try {
    await storage.resetData();
    res.json({ success: true, message: 'Data berhasil direset ke nilai awal' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Fallback to index.html for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start local server if run directly with smart auto-port detection
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3050;

function startServer(port) {
  const server = app.listen(port, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Aplikasi Laporan PKL UNUGHA Cilacap Aktif!`);
    console.log(`📡 URL Akses    : http://localhost:${port}`);
    console.log(`👤 Mahasiswa    : Mohammad Asngad (23EO10053)`);
    console.log(`👩‍🏫 DPL          : Eka Susilowati, S.Si, M.Sc.`);
    console.log(`🏢 Lokasi PKL   : LPTNU UNUGHA Cilacap`);
    console.log(`=======================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️ Port ${port} sedang dipakai oleh aplikasi lain.`);
      console.log(`🔄 Otomatis berpindah dan mencoba port ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });
}

if (require.main === module) {
  startServer(DEFAULT_PORT);
}

module.exports = app;
