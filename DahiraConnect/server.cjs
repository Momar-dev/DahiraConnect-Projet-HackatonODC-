const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Allow large payloads for logos (base64)

// ─── Database Init ──────────────────────────────────────────────────────────────
const db = new Database(path.join(__dirname, 'dahira.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS dahira (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    number TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    logo TEXT,
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS system_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'president', 'treasurer')),
    status TEXT DEFAULT 'active',
    join_date TEXT
  );

  CREATE TABLE IF NOT EXISTS members (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    status TEXT DEFAULT 'active',
    join_date TEXT,
    contributions INTEGER DEFAULT 0,
    code TEXT NOT NULL,
    mobile_access INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS contributions (
    id TEXT PRIMARY KEY,
    member_id TEXT NOT NULL,
    member_name TEXT NOT NULL,
    type TEXT NOT NULL,
    amount INTEGER NOT NULL,
    date TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT DEFAULT 'paid'
  );

  CREATE TABLE IF NOT EXISTS campaigns (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    target_amount INTEGER NOT NULL,
    current_amount INTEGER DEFAULT 0,
    date_created TEXT,
    is_active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT,
    type TEXT NOT NULL CHECK(type IN ('event', 'announcement')),
    date TEXT,
    time TEXT,
    location TEXT,
    created_at TEXT
  );
`);

// ─── Production - No demo data seeded ─────────────────────────────────────────────────────────────

// ─── API Routes ─────────────────────────────────────────────────────────────────

// Auth
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare(
    'SELECT * FROM system_users WHERE (email=? OR phone=?) AND password=?'
  ).get(email, email, password);
  if (!user) return res.status(401).json({ error: 'Identifiants incorrects.' });
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

// Quick login (demo only)
app.post('/api/auth/quick', (req, res) => {
  const { role } = req.body;
  const user = db.prepare('SELECT * FROM system_users WHERE role=?').get(role);
  if (!user) return res.status(404).json({ error: 'Rôle non trouvé.' });
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

// Mobile auth (member login)
app.post('/api/auth/mobile', (req, res) => {
  const { phone, code } = req.body;
  const member = db.prepare('SELECT * FROM members WHERE phone=? AND code=?').get(phone, code);
  if (!member) return res.status(401).json({ error: 'Numéro ou code incorrect.' });
  if (member.status !== 'active') return res.status(403).json({ error: 'Votre compte est en attente de validation.' });
  res.json({ member });
});

// Dahira info
app.get('/api/dahira', (_, res) => res.json(db.prepare('SELECT * FROM dahira').get()));
app.put('/api/dahira', (req, res) => {
  const d = req.body;
  db.prepare(
    'UPDATE dahira SET name=?, number=?, address=?, phone=?, email=?, logo=? WHERE id=?'
  ).run(d.name, d.number, d.address, d.phone, d.email, d.logo, d.id);
  res.json(db.prepare('SELECT * FROM dahira').get());
});

// Members
app.get('/api/members', (_, res) => res.json(db.prepare('SELECT * FROM members ORDER BY join_date DESC').all()));
app.post('/api/members', (req, res) => {
  const { name, phone, email, code } = req.body;
  const exists = db.prepare('SELECT id FROM members WHERE phone=?').get(phone);
  if (exists) return res.status(400).json({ error: 'Ce numéro est déjà enregistré.' });
  const finalCode = code || Math.floor(100000 + Math.random() * 900000).toString().substring(0, 6);
  const id = 'm_' + Date.now();
  db.prepare('INSERT INTO members (id,name,phone,email,status,join_date,contributions,code,mobile_access) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(id, name, phone, email || '', 'active', new Date().toISOString().split('T')[0], 0, finalCode, 1);
  res.json({ member: db.prepare('SELECT * FROM members WHERE id=?').get(id), code: finalCode });
});
app.put('/api/members/:id/approve', (req, res) => {
  db.prepare("UPDATE members SET status='active', mobile_access=1 WHERE id=?").run(req.params.id);
  res.json({ success: true });
});
app.delete('/api/members/:id', (req, res) => {
  db.prepare('DELETE FROM members WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// Contributions
app.get('/api/contributions', (_, res) => res.json(db.prepare('SELECT * FROM contributions ORDER BY date DESC').all()));
app.post('/api/contributions', (req, res) => {
  const { memberId, memberName, type, amount, paymentMethod } = req.body;
  const id = 'c_' + Date.now();
  const date = new Date().toISOString().split('T')[0];
  db.prepare('INSERT INTO contributions VALUES (?,?,?,?,?,?,?,?)')
    .run(id, memberId, memberName, type, Number(amount), date, paymentMethod, 'paid');
  db.prepare('UPDATE members SET contributions = contributions + ? WHERE id=?').run(Number(amount), memberId);
  res.json(db.prepare('SELECT * FROM contributions WHERE id=?').get(id));
});

// Campaigns
app.get('/api/campaigns', (_, res) => res.json(db.prepare('SELECT * FROM campaigns ORDER BY date_created DESC').all()));
app.post('/api/campaigns', (req, res) => {
  const { title, description, targetAmount } = req.body;
  const id = 'p_' + Date.now();
  db.prepare('INSERT INTO campaigns VALUES (?,?,?,?,?,?,?)')
    .run(id, title, description || '', Number(targetAmount), 0, new Date().toISOString().split('T')[0], 1);
  res.json(db.prepare('SELECT * FROM campaigns WHERE id=?').get(id));
});
app.post('/api/campaigns/:id/donate', (req, res) => {
  const { amount, paymentMethod, memberName } = req.body;
  const numAmount = Number(amount);
  const id = 'c_' + Date.now();
  const date = new Date().toISOString().split('T')[0];
  db.prepare('INSERT INTO contributions VALUES (?,?,?,?,?,?,?,?)')
    .run(id, 'external', memberName || 'Adhérent', 'Don - Cagnotte', numAmount, date, paymentMethod, 'paid');
  db.prepare('UPDATE campaigns SET current_amount = current_amount + ? WHERE id=?').run(numAmount, req.params.id);
  res.json({ success: true });
});

// Events
app.get('/api/events', (_, res) => res.json(db.prepare('SELECT * FROM events ORDER BY created_at DESC').all()));
app.post('/api/events', (req, res) => {
  const { title, content, type, date, time, location } = req.body;
  const id = 'e_' + Date.now();
  db.prepare('INSERT INTO events VALUES (?,?,?,?,?,?,?,?)')
    .run(id, title, content || '', type, date || '', time || '', location || '', new Date().toISOString().split('T')[0]);
  res.json(db.prepare('SELECT * FROM events WHERE id=?').get(id));
});
app.delete('/api/events/:id', (req, res) => {
  db.prepare('DELETE FROM events WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// System users update (settings)
app.put('/api/system-users/:role', (req, res) => {
  const { name, phone, email, password } = req.body;
  if (password) {
    db.prepare('UPDATE system_users SET name=?, phone=?, email=?, password=? WHERE role=?')
      .run(name, phone, email, password, req.params.role);
  } else {
    db.prepare('UPDATE system_users SET name=?, phone=?, email=? WHERE role=?')
      .run(name, phone, email, req.params.role);
  }
  const { password: _, ...safe } = db.prepare('SELECT * FROM system_users WHERE role=?').get(req.params.role);
  res.json(safe);
});

// Metrics
app.get('/api/metrics', (_, res) => {
  const total = db.prepare("SELECT COALESCE(SUM(amount),0) as v FROM contributions").get().v;
  const cotisations = db.prepare("SELECT COALESCE(SUM(amount),0) as v FROM contributions WHERE type LIKE '%Cotisation%'").get().v;
  const dons = db.prepare("SELECT COALESCE(SUM(amount),0) as v FROM contributions WHERE type NOT LIKE '%Cotisation%'").get().v;
  const thisMonth = new Date().toISOString().substring(0,7);
  const monthlyTotal = db.prepare("SELECT COALESCE(SUM(amount),0) as v FROM contributions WHERE date LIKE ?").get(thisMonth+'%').v;
  const totalMembers = db.prepare("SELECT COUNT(*) as v FROM members WHERE status='active'").get().v;
  const pendingMembers = db.prepare("SELECT COUNT(*) as v FROM members WHERE status='pending'").get().v;
  res.json({ total, cotisations, dons, monthlyTotal, totalMembers, pendingMembers });
});

// Mobile metrics (per member)
app.get('/api/members/:id/contributions', (req, res) => {
  const list = db.prepare('SELECT * FROM contributions WHERE member_id=? ORDER BY date DESC').all(req.params.id);
  res.json(list);
});

// Reset (hackathon only)
app.post('/api/reset', (_, res) => {
  db.exec('DELETE FROM contributions; DELETE FROM campaigns; DELETE FROM events; DELETE FROM members; DELETE FROM system_users; DELETE FROM dahira;');
  res.json({ success: true });
});

// ─── Start Server ───────────────────────────────────────────────────────────────
const RETRY_DELAY = 2000;
const MAX_RETRIES = 30; // ~60s : le temps qu'une ancienne instance se ferme
let retries = 0;

function startServer() {
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[DahiraConnect API] Serveur démarré sur http://localhost:${PORT}`);
    console.log(`[DahiraConnect API] Base de données SQLite : dahira.db`);
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      retries++;
      if (retries === 1) {
        console.error(`[DahiraConnect API] Le port ${PORT} est occupé par une autre instance de DahiraConnect.`);
        console.error(`[DahiraConnect API] Fermez l'autre terminal (Ctrl+C) puis relancez — nouvelle tentative dans ${RETRY_DELAY / 1000}s...`);
      } else if (retries <= MAX_RETRIES) {
        console.error(`[DahiraConnect API] Tentative ${retries}/${MAX_RETRIES} dans ${RETRY_DELAY / 1000}s...`);
      } else {
        console.error(`[DahiraConnect API] Port ${PORT} toujours occupé après ${MAX_RETRIES} tentatives. Arrêt.`);
        process.exit(1);
      }
      setTimeout(startServer, RETRY_DELAY);
    } else {
      console.error('[DahiraConnect API] Erreur serveur:', err);
      process.exit(1);
    }
  });
}

startServer();
