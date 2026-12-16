'use strict';
/*
 * Natalia López Studio — backend real (sin dependencias, Node >= 22.5).
 *
 * Sirve el frontend estático de public/ y una API JSON:
 *   GET  /api/health · GET /api/bootstrap
 *   POST /api/auth/register|login|logout|forgot|reset|password
 *   DELETE /api/auth/account
 *   POST /api/sync   (sincronización de colecciones con reglas por rol y
 *                     versionado optimista: baseSyncVersion)
 *   POST /api/holds  (retención temporal de un hueco, 10 min)
 *   POST /api/holds/release
 *
 * Persistencia en SQLite (node:sqlite). Las colecciones del frontend se
 * guardan como documentos JSON validados; las contraseñas con scrypt y las
 * sesiones como tokens aleatorios hasheados con HMAC.
 * Recordatorios: worker cada 60 s; email vía SMTP propio (net/tls) si está
 * configurado. Sin proveedor SMS/WhatsApp/push contratado: esos envíos se
 * marcan como 'sin-proveedor', nunca se finge un envío.
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const net = require('node:net');
const tls = require('node:tls');
const { DatabaseSync } = require('node:sqlite');

// ---------- Configuración ----------
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'data', 'app.db');
const PUBLIC_DIR = path.join(__dirname, 'public');
const PUBLIC_URL = String(process.env.PUBLIC_URL || '').trim().replace(/\/+$/, '');
const TRUST_PROXY = String(process.env.TRUST_PROXY || '').toLowerCase() === 'true';
const COOKIE_SECURE = String(process.env.COOKIE_SECURE || '').toLowerCase() === 'true'
  || PUBLIC_URL.toLowerCase().startsWith('https://');
let SESSION_SECRET = process.env.SESSION_SECRET || '';
if (!SESSION_SECRET) {
  SESSION_SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('[config] SESSION_SECRET no definida: se usa una efímera (las sesiones se invalidarán al reiniciar). Define SESSION_SECRET en producción.');
}
const SMTP = {
  host: String(process.env.SMTP_HOST || '').trim(),
  port: Number(process.env.SMTP_PORT || 587),
  user: String(process.env.SMTP_USER || ''),
  pass: String(process.env.SMTP_PASS || ''),
  from: String(process.env.SMTP_FROM || '').trim(),
  secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
};
const smtpConfigured = Boolean(SMTP.host && SMTP.from && (!SMTP.user || SMTP.pass));
const SESSION_DAYS = 30;
const MAX_BODY = 8 * 1024 * 1024; // imágenes data URL incluidas
const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;
const HOLD_TTL_MS = Math.max(1000, Number(process.env.HOLD_TTL_MS || 10 * 60 * 1000));
const DEFAULT_BOOKING_POLICY = {
  minNoticeHours: 24,
  text: 'Puedes reprogramar o cancelar tu cita desde «Mis citas» con al menos 24 horas de antelación. Si necesitas un cambio con menos tiempo, contacta con el estudio y lo revisamos contigo.',
};

// ---------- Base de datos ----------
fs.mkdirSync(path.dirname(path.resolve(DB_PATH)), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    telefono_norm TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS reset_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS booking_holds (
    token_hash TEXT PRIMARY KEY,
    service_id TEXT NOT NULL,
    extra_ids TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    duration INTEGER NOT NULL,
    total REAL NOT NULL,
    desde INTEGER NOT NULL DEFAULT 0,
    user_id TEXT,
    expires_at INTEGER NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_booking_holds_expires ON booking_holds(expires_at);
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_users_telefono ON users(telefono_norm);
`);

// ---------- Utilidades ----------
const nowSec = () => Math.floor(Date.now() / 1000);
const nowIso = () => new Date().toISOString();
const pad = (n) => String(n).padStart(2, '0');
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, max = 300) => (v == null ? '' : String(v)).trim().slice(0, max);
const round2 = (n) => Math.round(Number(n) * 100) / 100;
const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
function httpError(status, message, code) {
  const e = new Error(message); e.status = status; if (code) e.code = code; return e;
}
const newId = (prefix) => `${prefix}-${crypto.randomBytes(9).toString('base64url')}`;

function validDate(v) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v || ''))) return false;
  const [y, m, d] = v.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
const validTime = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || ''));
function bookingStart(b) {
  const [y, m, d] = String(b.date).split('-').map(Number);
  const [h, mi] = String(b.time).split(':').map(Number);
  return new Date(y, m - 1, d, h, mi, 0, 0);
}
function weekday(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}
/** Normaliza un teléfono español: acepta +34 / 0034 y exige 9 dígitos. Devuelve '' si no es válido. */
function normalizePhone(v) {
  let digits = String(v || '').replace(/[\s().-]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('0034')) digits = digits.slice(4);
  else if (digits.startsWith('34') && digits.length === 11) digits = digits.slice(2);
  return /^[6789]\d{8}$/.test(digits) ? digits : '';
}
function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(password), salt, 64);
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}
function verifyPassword(password, stored) {
  try {
    const [scheme, saltB64, hashB64] = String(stored).split('$');
    if (scheme !== 'scrypt') return false;
    const expected = Buffer.from(hashB64, 'base64');
    const actual = crypto.scryptSync(String(password), Buffer.from(saltB64, 'base64'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch { return false; }
}
const tokenHash = (token) => crypto.createHmac('sha256', SESSION_SECRET).update(String(token)).digest('hex');
function canonical(v) {
  if (Array.isArray(v)) return `[${v.map(canonical).join(',')}]`;
  if (isObj(v)) return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}`;
  return JSON.stringify(v);
}

// ---------- Estado / colecciones ----------
function getState(key, fallback) {
  const row = db.prepare('SELECT value FROM state WHERE key = ?').get(key);
  if (!row) return fallback;
  try { return JSON.parse(row.value); } catch { return fallback; }
}
function setState(key, value) {
  db.prepare('INSERT INTO state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(key, JSON.stringify(value));
}
function syncMeta() {
  const version = Number(getState('syncVersion', 0));
  return {
    syncVersion: Number.isInteger(version) && version >= 0 ? version : 0,
    syncUpdatedAt: getState('syncUpdatedAt', null),
  };
}
function bumpSyncVersion() {
  const next = syncMeta().syncVersion + 1;
  setState('syncVersion', next);
  setState('syncUpdatedAt', nowIso());
  return next;
}
function loadCollection(table) {
  return db.prepare(`SELECT data FROM ${table}`).all().map((r) => JSON.parse(r.data));
}
function saveCollection(table, items) {
  db.prepare(`DELETE FROM ${table}`).run();
  const ins = db.prepare(`INSERT INTO ${table} (id, data) VALUES (?, ?)`);
  for (const item of items) ins.run(String(item.id), JSON.stringify(item));
}
function loadUsers() {
  return db.prepare('SELECT id, password_hash, data FROM users').all()
    .map((r) => ({ ...JSON.parse(r.data), _hash: r.password_hash }));
}
function saveUsers(users) {
  db.prepare('DELETE FROM users').run();
  const ins = db.prepare('INSERT INTO users (id, email, telefono_norm, password_hash, data) VALUES (?, ?, ?, ?, ?)');
  for (const u of users) {
    const { _hash, _passwordChanged, ...data } = u;
    ins.run(String(u.id), u.email, normalizePhone(u.telefono), _hash, JSON.stringify(data));
  }
}
const publicUser = (u) => {
  if (!u) return null;
  const { _hash, _passwordChanged, ...rest } = u;
  return rest;
};
const catalog = () => ({
  services: getState('services', []),
  extras: getState('extras', []),
  avail: getState('avail', { open: '10:00', close: '20:00', slot: 45, days: [1, 2, 3, 4, 5, 6] }),
  closures: getState('closures', []),
  gallery: getState('gallery', []),
  gallerySettings: getState('gallerySettings', { title: 'Trabajos realizados', autoplay: true, interval: 5 }),
  bookingPolicy: sanitizeBookingPolicy(getState('bookingPolicy', DEFAULT_BOOKING_POLICY)),
});

// ---------- Semilla idempotente (tarifa real) ----------
const SEED_SERVICES = [
  { id: 'man-gel', name: 'Manicura rusa con gel', category: 'Manicura', price: 23.5, desde: true, duration: 90, active: true, desc: 'Retirada del producto anterior, corte o limado de la uña, limpieza profunda de la cutícula, estructura en gel, esmaltado de un solo color y acabado con hidratación.', image: '' },
  { id: 'man-sin', name: 'Manicura rusa sin esmaltado', category: 'Manicura', price: 13.5, desde: false, duration: 35, active: true, desc: 'Retirada del esmaltado, corte o limado de la uña natural, limpieza profunda de cutícula y acabado con hidratación.', image: '' },
  { id: 'ped-sin', name: 'Pedicura estética sin esmaltado', category: 'Pedicura', price: 13.5, desde: false, duration: 30, active: true, desc: 'Limpieza en profundidad de las cutículas y acabado con hidratación.', image: '' },
  { id: 'ped-basica', name: 'Pedicura estética básica', category: 'Pedicura', price: 23.5, desde: true, duration: 70, active: true, desc: 'Limpieza en profundidad de las cutículas y esmaltado.', image: '' },
  { id: 'ped-completa', name: 'Pedicura estética completa', category: 'Pedicura', price: 35, desde: true, duration: 90, active: true, desc: 'Limpieza en profundidad de las cutículas, talones, esmaltado y acabado Jelly spa.', image: '' },
  { id: 'pest-lifting', name: 'Lifting de pestañas coreano', category: 'Pestañas', price: 40, desde: false, duration: 60, active: true, desc: '', image: '' },
  { id: 'corp-preso', name: 'Presoterapia', category: 'Tratamientos corporales', price: 15, desde: false, duration: 30, active: true, desc: 'Consultar bonos.', image: '' },
  { id: 'corp-roll', name: 'Rollaction', category: 'Tratamientos corporales', price: 35, desde: false, duration: 40, active: true, desc: 'Consultar bonos.', image: '' },
  { id: 'lab-hydra', name: 'Hydralips', category: 'Labios', price: 40, desde: false, duration: 30, active: true, desc: '', image: '' },
  { id: 'lab-gloss', name: 'Glossyps', category: 'Labios', price: 120, desde: false, duration: 60, active: true, desc: '', image: '' },
  { id: 'cej-diseno', name: 'Diseño + depilación', category: 'Cejas', price: 10, desde: false, duration: 15, active: true, desc: '', image: '' },
  { id: 'cej-tinte', name: 'Diseño + depilación + tinte', category: 'Cejas', price: 15, desde: false, duration: 30, active: true, desc: '', image: '' },
];
const SEED_EXTRAS = [
  { id: 'na-francesa', name: 'Francesa', group: 'Nail Art', price: 2, duration: 10, active: true },
  { id: 'na-baby', name: 'Baby boomer', group: 'Nail Art', price: 2, duration: 10, active: true },
  { id: 'na-gato', name: 'Ojo de gato', group: 'Nail Art', price: 2, duration: 10, active: true },
  { id: 'na-perlado', name: 'Perlado', group: 'Nail Art', price: 2, duration: 10, active: true },
  { id: 'na-sencilla', name: 'Decoración sencilla 1 o 2 dedos', group: 'Nail Art', price: 2, duration: 10, active: true },
  { id: 'na-media', name: 'Decoración media 4 o 6 dedos', group: 'Nail Art', price: 4, duration: 15, active: true },
  { id: 'na-elaborada', name: 'Decoración elaborada manos completas', group: 'Nail Art', price: 5, duration: 30, active: true },
  { id: 'na-piedritas', name: 'Piedritas', group: 'Nail Art', price: 1.5, duration: 6, active: true },
  { id: 'na-rota', name: 'Arreglo uña rota', group: 'Nail Art', price: 1.5, duration: 5, active: true },
  { id: 'na-stamping', name: 'Stamping', group: 'Nail Art', price: 2, duration: 10, active: true },
  { id: 'ex-retirada', name: 'Retirada de esmalte', group: 'Extras', price: 4, duration: 15, active: true },
  { id: 'ex-retirada-otro', name: 'Retirada de esmalte de otro centro', group: 'Extras', price: 8, duration: 15, active: true },
];
const SEED_GALLERY = [
  { id: 'gal-muestra-1', title: 'Manicura rusa con gel', category: 'Manicura', serviceId: 'man-gel', image: '', alt: 'Trabajo de manicura rusa con gel', visible: true, sample: true },
  { id: 'gal-muestra-2', title: 'Pedicura estética completa', category: 'Pedicura', serviceId: 'ped-completa', image: '', alt: 'Trabajo de pedicura estética completa', visible: true, sample: true },
  { id: 'gal-muestra-3', title: 'Lifting de pestañas coreano', category: 'Pestañas', serviceId: 'pest-lifting', image: '', alt: 'Trabajo de lifting de pestañas coreano', visible: true, sample: true },
  { id: 'gal-muestra-4', title: 'Diseño de cejas', category: 'Cejas', serviceId: 'cej-diseno', image: '', alt: 'Trabajo de diseño de cejas', visible: true, sample: true },
];
function seed() {
  const defaults = {
    services: SEED_SERVICES,
    extras: SEED_EXTRAS,
    avail: { open: '10:00', close: '20:00', slot: 45, days: [1, 2, 3, 4, 5, 6] },
    closures: [],
    gallery: SEED_GALLERY,
    gallerySettings: { title: 'Trabajos realizados', autoplay: true, interval: 5 },
    bookingPolicy: DEFAULT_BOOKING_POLICY,
    syncVersion: 0,
    syncUpdatedAt: null,
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (!db.prepare('SELECT key FROM state WHERE key = ?').get(key)) setState(key, value);
  }
  const users = loadUsers();
  if (!users.some((u) => u.role === 'admin')) {
    const email = str(process.env.ADMIN_EMAIL || '', 200).toLowerCase();
    const password = String(process.env.ADMIN_PASSWORD || '');
    const nombre = str(process.env.ADMIN_NAME || 'Administración', 120) || 'Administración';
    if (email && password) {
      if (!isEmail(email)) console.error('[admin] ADMIN_EMAIL no es un email válido; no se creó el administrador inicial.');
      else if (password.length < 10) console.error('[admin] ADMIN_PASSWORD debe tener al menos 10 caracteres; no se creó el administrador inicial.');
      else if (users.some((u) => u.email === email)) console.error('[admin] ADMIN_EMAIL ya pertenece a una cuenta existente; no se creó el administrador inicial.');
      else {
        users.push({
          id: newId('u'), nombre, telefono: '', email, role: 'admin', active: true,
          created: nowIso(), prefs: { recordatorios: false, channel: 'email' }, consent: { privacidad: true, recordatorios: false, at: Date.now() },
          _hash: hashPassword(password),
        });
        saveUsers(users);
        console.log(`[admin] Administrador inicial creado: ${email}`);
      }
    } else {
      console.warn('[admin] Sin administrador: define ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 10 caracteres) y reinicia para crearlo.');
    }
  }
}
seed();

// ---------- Retenciones temporales de hueco ----------
function cleanupHolds() {
  db.prepare('DELETE FROM booking_holds WHERE expires_at <= ?').run(Date.now());
}
function holdBusyEntry(row) {
  return {
    id: `hold-${String(row.token_hash).slice(0, 16)}`,
    date: row.date, time: row.time, duration: row.duration,
    status: 'confirmada', busy: true, hold: true,
    expiresAt: new Date(row.expires_at).toISOString(),
  };
}
function activeHolds() {
  cleanupHolds();
  return db.prepare('SELECT * FROM booking_holds WHERE expires_at > ? ORDER BY date, time')
    .all(Date.now());
}
function holdFromToken(token) {
  if (!token) return null;
  cleanupHolds();
  return db.prepare('SELECT * FROM booking_holds WHERE token_hash = ? AND expires_at > ?')
    .get(tokenHash(token), Date.now()) || null;
}
function checkHoldOverlap(booking, exceptTokenHash = null) {
  const clash = activeHolds().find((h) => h.token_hash !== exceptTokenHash
    && overlaps(booking, { date: h.date, time: h.time, duration: h.duration }));
  if (clash) {
    throw httpError(409,
      'Ese hueco está retenido temporalmente mientras otra persona confirma su reserva. Prueba otra hora o vuelve a intentarlo en unos minutos.',
      'slot-held');
  }
}
function createHold(req, body) {
  rateLimit(`hold:${clientIp(req)}`, 30);
  const cat = catalog();
  const service = cat.services.find((x) => x.id === str(body.serviceId, 80));
  if (!service || !service.active) throw httpError(400, 'El servicio elegido no está disponible.');
  const extraIds = Array.isArray(body.extraIds)
    ? [...new Set(body.extraIds.map((x) => str(x, 80)).filter(Boolean))].slice(0, 30) : [];
  const extras = extraIds.map((id) => {
    const extra = cat.extras.find((x) => x.id === id);
    if (!extra || extra.active === false) throw httpError(400, 'Uno de los complementos elegidos no está disponible.');
    return extra;
  });
  if (!validDate(body.date) || !validTime(body.time)) throw httpError(400, 'Fecha u hora de cita no válida.');
  const candidate = {
    date: body.date, time: body.time,
    duration: service.duration + extras.reduce((sum, e) => sum + e.duration, 0),
    total: round2(service.price + extras.reduce((sum, e) => sum + e.price, 0)),
    desde: Boolean(service.desde), status: 'confirmada',
  };
  if (bookingStart(candidate).getTime() <= Date.now()) {
    throw httpError(409, 'No se puede reservar en una fecha u hora pasada.', 'slot-past');
  }
  checkSchedule(candidate, cat.avail, cat.closures);
  const user = currentUser(req);
  let result;
  db.exec('BEGIN IMMEDIATE');
  try {
    cleanupHolds();
    const active = db.prepare('SELECT COUNT(*) AS n FROM booking_holds WHERE expires_at > ?').get(Date.now()).n;
    if (active >= 100) throw httpError(429, 'Hay demasiadas reservas en curso. Inténtalo de nuevo en unos minutos.');
    const bookings = loadCollection('bookings');
    const clash = bookings.find((b) => b.status !== 'cancelada' && overlaps(candidate, b));
    if (clash) throw httpError(409, 'Ese hueco acaba de ocuparse. Elige otra hora.', 'slot-taken');
    checkHoldOverlap(candidate);
    const token = crypto.randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + HOLD_TTL_MS;
    db.prepare(`INSERT INTO booking_holds
      (token_hash, service_id, extra_ids, date, time, duration, total, desde, user_id, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(tokenHash(token), service.id, JSON.stringify(extraIds), candidate.date, candidate.time,
        candidate.duration, candidate.total, candidate.desde ? 1 : 0,
        user ? user.id : null, expiresAt, Date.now());
    result = {
      ok: true, holdToken: token,
      holdBusyId: `hold-${tokenHash(token).slice(0, 16)}`,
      expiresAt: new Date(expiresAt).toISOString(),
      date: candidate.date, time: candidate.time,
      duration: candidate.duration, total: candidate.total, desde: candidate.desde,
    };
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* noop */ }
    throw err;
  }
  return result;
}
function releaseHold(body) {
  const token = str(body && body.holdToken, 200);
  if (token) db.prepare('DELETE FROM booking_holds WHERE token_hash = ?').run(tokenHash(token));
  return { ok: true };
}

// ---------- Bootstrap según rol ----------
function busyEntry(b) {
  return { id: `busy-${b.id}`, date: b.date, time: b.time, duration: b.duration, status: 'confirmada', busy: true };
}
function isFutureBusy(b) {
  return b.status === 'confirmada' && bookingStart(b).getTime() + b.duration * 60000 > Date.now();
}
function bootstrapFor(user) {
  const cat = catalog();
  const bookings = loadCollection('bookings');
  const base = {
    mode: 'real',
    user: user ? publicUser(user) : null,
    services: cat.services,
    extras: cat.extras,
    avail: cat.avail,
    closures: cat.closures,
    gallery: cat.gallery,
    gallerySettings: cat.gallerySettings,
    bookingPolicy: cat.bookingPolicy,
    holds: activeHolds().map(holdBusyEntry),
    // Capacidad segura para la interfaz: solo un booleano, sin datos SMTP.
    reminderEmailConfigured: smtpConfigured,
    smtpConfigured,
    ...syncMeta(),
  };
  if (!user) {
    return { ...base, bookings: bookings.filter(isFutureBusy).map(busyEntry), users: [], reminders: [], notifications: [] };
  }
  if (user.role === 'admin') {
    return {
      ...base,
      bookings,
      users: loadUsers().map(publicUser),
      reminders: loadCollection('reminders'),
      notifications: loadCollection('notifications'),
    };
  }
  const own = bookings.filter((b) => b.userId === user.id)
    .map(({ cobrado, cobradoAt, ...rest }) => rest);
  const busy = bookings.filter((b) => b.userId !== user.id && isFutureBusy(b)).map(busyEntry);
  return {
    ...base,
    bookings: [...own, ...busy],
    users: [publicUser(user)],
    reminders: loadCollection('reminders').filter((r) => r.userId === user.id),
    notifications: loadCollection('notifications').filter((n) => n.userId === user.id),
  };
}

// ---------- Validación de colecciones ----------
function checkArray(v, name, max) {
  if (!Array.isArray(v)) throw httpError(400, `«${name}» debe ser una lista.`);
  if (v.length > max) throw httpError(400, `«${name}» supera el máximo permitido.`);
  return v;
}
function checkUniqueIds(items, name) {
  const seen = new Set();
  for (const it of items) {
    if (seen.has(it.id)) throw httpError(400, `Hay identificadores duplicados en «${name}».`);
    seen.add(it.id);
  }
}
function validImage(v) {
  const image = v == null ? '' : String(v);
  if (!image) return '';
  if (image.startsWith('https://')) {
    if (image.length > 2048) throw httpError(400, 'La URL de la imagen es demasiado larga.');
    try { new URL(image); } catch { throw httpError(400, 'La URL de la imagen no es válida.'); }
    return image;
  }
  const m = image.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw httpError(400, 'La imagen debe ser una URL https:// o una imagen PNG/JPEG/WebP incrustada.');
  if (m[2].length * 0.75 > MAX_IMAGE_BYTES) throw httpError(400, 'La imagen supera el tamaño máximo de 1,5 MB.');
  return image;
}
function priceField(v, name) {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 100000) throw httpError(400, `Precio no válido en «${name}».`);
  return round2(n);
}
function durationField(v, name, max = 720) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < 1 || n > max) throw httpError(400, `Duración no válida en «${name}».`);
  return n;
}
function sanitizeBookingPolicy(v) {
  const fallback = DEFAULT_BOOKING_POLICY;
  if (!isObj(v)) return { ...fallback };
  const hours = Math.round(Number(v.minNoticeHours));
  return {
    minNoticeHours: Number.isFinite(hours) ? Math.min(720, Math.max(0, hours)) : fallback.minNoticeHours,
    text: str(v.text, 1000) || fallback.text,
  };
}
function sanitizeServices(v) {
  const items = checkArray(v, 'services', 500).map((s) => {
    if (!isObj(s)) throw httpError(400, 'Servicio no válido.');
    const id = str(s.id, 80);
    const name = str(s.name, 160);
    if (!id || name.length < 2) throw httpError(400, 'Cada servicio necesita identificador y nombre.');
    return {
      id, name, category: str(s.category, 80) || 'General',
      price: priceField(s.price, name), desde: Boolean(s.desde),
      duration: durationField(s.duration, name), active: s.active !== false,
      desc: str(s.desc, 2000), image: validImage(s.image),
      tag: str(s.tag, 48),
    };
  });
  checkUniqueIds(items, 'services');
  return items;
}
function sanitizeExtras(v) {
  const items = checkArray(v, 'extras', 500).map((s) => {
    if (!isObj(s)) throw httpError(400, 'Complemento no válido.');
    const id = str(s.id, 80);
    const name = str(s.name, 160);
    if (!id || name.length < 2) throw httpError(400, 'Cada complemento necesita identificador y nombre.');
    return {
      id, name, group: str(s.group, 80) || 'Extras',
      price: priceField(s.price, name), duration: durationField(s.duration, name),
      active: s.active !== false,
    };
  });
  checkUniqueIds(items, 'extras');
  return items;
}
function sanitizeAvail(v) {
  if (!isObj(v) || !validTime(v.open) || !validTime(v.close)) throw httpError(400, 'Horario no válido.');
  if (toMin(v.close) <= toMin(v.open)) throw httpError(400, 'La hora de cierre debe ser posterior a la de apertura.');
  const slot = Math.round(Number(v.slot));
  if (!Number.isFinite(slot) || slot < 5 || slot > 240) throw httpError(400, 'Intervalo de huecos no válido.');
  const days = Array.isArray(v.days)
    ? [...new Set(v.days.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
    : [];
  if (!days.length) throw httpError(400, 'Selecciona al menos un día abierto.');
  return { open: v.open, close: v.close, slot, days };
}
function sanitizeClosures(v) {
  const items = checkArray(v, 'closures', 1000).map((c) => {
    if (!isObj(c)) throw httpError(400, 'Cierre no válido.');
    const id = str(c.id, 80) || newId('cierre');
    if (!validDate(c.start) || !validDate(c.end) || c.end < c.start) throw httpError(400, 'Fechas de cierre no válidas.');
    return { id, start: c.start, end: c.end, reason: str(c.reason, 160), note: str(c.note, 500) };
  });
  checkUniqueIds(items, 'closures');
  return items;
}
function sanitizeGallery(v) {
  const items = checkArray(v, 'gallery', 500).map((g) => {
    if (!isObj(g)) throw httpError(400, 'Elemento de galería no válido.');
    const id = str(g.id, 80) || newId('gal');
    return {
      id, title: str(g.title, 160), category: str(g.category, 80),
      serviceId: g.serviceId == null ? null : str(g.serviceId, 80),
      image: validImage(g.image), alt: str(g.alt, 300),
      visible: g.visible !== false, sample: Boolean(g.sample),
    };
  });
  checkUniqueIds(items, 'gallery');
  return items;
}
function sanitizeGallerySettings(v) {
  if (!isObj(v)) throw httpError(400, 'Ajustes de galería no válidos.');
  const interval = Number(v.interval);
  return {
    title: str(v.title, 160) || 'Nuestros trabajos',
    autoplay: v.autoplay !== false,
    interval: Number.isFinite(interval) && interval > 0 ? Math.min(interval, 120000) : 4000,
  };
}
function sanitizePrefs(v, fallback) {
  if (!isObj(v)) return { recordatorios: false, channel: 'email', ...(fallback || {}) };
  const channel = ['telefono', 'sms', 'whatsapp'].includes(str(v.channel, 20).toLowerCase()) ? 'telefono' : 'email';
  return { recordatorios: Boolean(v.recordatorios), channel };
}
function sanitizeConsent(v, fallback = false) {
  if (typeof v === 'boolean' || typeof v === 'string') return typeof v === 'string' ? v.slice(0, 200) : v;
  if (isObj(v)) {
    const out = {};
    for (const [k, val] of Object.entries(v).slice(0, 10)) {
      if (['boolean', 'string', 'number'].includes(typeof val)) out[str(k, 40)] = typeof val === 'string' ? val.slice(0, 200) : val;
    }
    return out;
  }
  return fallback;
}
const BOOKING_STATUS = ['confirmada', 'cancelada', 'completada'];
function sanitizeBookingBase(b) {
  if (!isObj(b)) throw httpError(400, 'Cita no válida.');
  if (!validDate(b.date)) throw httpError(400, 'Fecha de cita no válida.');
  if (!validTime(b.time)) throw httpError(400, 'Hora de cita no válida.');
  if (!BOOKING_STATUS.includes(b.status)) throw httpError(400, 'Estado de cita no válido.');
  return {
    id: str(b.id, 100) || newId('b'),
    serviceId: b.serviceId == null ? null : str(b.serviceId, 80),
    serviceName: str(b.serviceName, 200),
    extraIds: Array.isArray(b.extraIds) ? [...new Set(b.extraIds.map((x) => str(x, 80)).filter(Boolean))].slice(0, 30) : [],
    extraNames: Array.isArray(b.extraNames) ? b.extraNames.map((x) => str(x, 160)).filter(Boolean).slice(0, 30) : [],
    date: b.date, time: b.time,
    duration: durationField(b.duration, 'cita'),
    total: priceField(b.total == null ? 0 : b.total, 'cita'),
    desde: Boolean(b.desde),
    nombre: str(b.nombre, 160), telefono: str(b.telefono, 40),
    email: str(b.email, 200).toLowerCase(),
    userId: b.userId == null || b.userId === '' ? null : str(b.userId, 100),
    origen: str(b.origen, 30),
    status: b.status,
    created: str(b.created, 40) || nowIso(),
    calSeq: Number.isInteger(Number(b.calSeq)) && Number(b.calSeq) >= 0 ? Number(b.calSeq) : 0,
    cobrado: b.cobrado == null ? null : priceField(b.cobrado, 'cobrado'),
    cobradoAt: b.cobradoAt == null ? null : str(b.cobradoAt, 40) || null,
    notes: str(b.notes, 1000),
  };
}
const NOTIF_STATUS = ['sin-leer', 'leido', 'resuelto', 'anulado'];
function sanitizeNotificationBase(n) {
  if (!isObj(n)) throw httpError(400, 'Notificación no válida.');
  const estado = NOTIF_STATUS.includes(n.estado) ? n.estado : 'sin-leer';
  const delayMin = Math.round(Number(n.delayMin));
  return {
    id: str(n.id, 100) || newId('n'),
    type: str(n.type, 60) || 'llegada-tarde',
    bookingId: n.bookingId == null ? null : str(n.bookingId, 100),
    userId: n.userId == null || n.userId === '' ? null : str(n.userId, 100),
    delayMin: Number.isFinite(delayMin) && delayMin >= 0 ? Math.min(delayMin, 1440) : 0,
    plus: ['boolean', 'number', 'string'].includes(typeof n.plus)
      ? (typeof n.plus === 'string' ? n.plus.slice(0, 60) : n.plus) : false,
    message: str(n.message, 1000),
    estado,
    sinLeer: estado === 'sin-leer',
    nombre: str(n.nombre, 160), telefono: str(n.telefono, 40),
    email: str(n.email, 200).toLowerCase(),
    serviceName: str(n.serviceName, 200),
    date: validDate(n.date) ? n.date : '', time: validTime(n.time) ? n.time : '',
    createdAt: str(n.createdAt, 40) || nowIso(),
    updatedAt: str(n.updatedAt, 40) || nowIso(),
    history: Array.isArray(n.history)
      ? n.history.filter(isObj).slice(0, 100).map((h) => {
        const out = {};
        for (const [k, val] of Object.entries(h).slice(0, 12)) {
          if (['boolean', 'string', 'number'].includes(typeof val) || val === null) {
            out[str(k, 40)] = typeof val === 'string' ? val.slice(0, 500) : val;
          }
        }
        return out;
      })
      : [],
  };
}

/** Comprueba horario, día abierto y cierres para una cita confirmada. */
function checkSchedule(booking, avail, closures) {
  if (!avail.days.includes(weekday(booking.date))) throw httpError(409, 'El estudio está cerrado ese día.');
  const start = toMin(booking.time);
  if (start < toMin(avail.open) || start + booking.duration > toMin(avail.close)) {
    throw httpError(409, 'Esa hora queda fuera del horario del estudio para la duración elegida.');
  }
  const closure = closures.find((c) => booking.date >= c.start && booking.date <= c.end);
  if (closure) throw httpError(409, `El estudio está cerrado ese día${closure.reason ? ` (${closure.reason})` : ''}. Elige otra fecha.`);
}
function overlaps(a, b) {
  if (a.date !== b.date) return false;
  const s1 = toMin(a.time); const e1 = s1 + a.duration;
  const s2 = toMin(b.time); const e2 = s2 + b.duration;
  return s1 < e2 && s2 < e1;
}
function checkOverlap(booking, others) {
  const clash = others.find((o) => o.id !== booking.id && o.status === 'confirmada' && overlaps(booking, o));
  if (clash) throw httpError(409, 'Ese hueco ya está ocupado por otra cita. Elige otra hora.');
}
/** ¿La cita es nueva o cambió fecha/hora/estado/duración respecto a BD? */
function bookingChanged(next, prev) {
  if (!prev) return true;
  return next.date !== prev.date || next.time !== prev.time
    || next.status !== prev.status || next.duration !== prev.duration;
}

// ---------- Recordatorios ----------
const REMINDER_OFFSETS = [24, 12, 1];
/**
 * Regenera los recordatorios de las citas afectadas.
 * - Solo citas confirmadas futuras y con permiso (prefs.recordatorios).
 * - Los pendientes/programados se recrean (id determinista por cita+offset+envío,
 *   conservando createdAt/shownAt y el estado 'pendiente' si ya lo estaba).
 * - Si la cita deja de ser elegible (cancelada/completada/borrada/sin permiso),
 *   los pendientes pasan a 'cancelado'. Los ya enviados/error quedan como histórico.
 */
function regenerateReminders(affectedBookings, deletedBookings = []) {
  if (!affectedBookings.length && !deletedBookings.length) return;
  const usersById = new Map(loadUsers().map((u) => [u.id, u]));
  let reminders = loadCollection('reminders');
  const cancelPending = (bookingId) => {
    reminders = reminders.map((r) => (r.bookingId === bookingId && ['programado', 'pendiente'].includes(r.estado)
      ? { ...r, estado: 'cancelado' } : r));
  };
  for (const b of deletedBookings) cancelPending(b.id);
  for (const b of affectedBookings) {
    const user = b.userId ? usersById.get(b.userId) : null;
    const start = bookingStart(b);
    const eligible = b.status === 'confirmada' && start.getTime() > Date.now()
      && user && user.active && user.prefs && user.prefs.recordatorios;
    if (!eligible) { cancelPending(b.id); continue; }
    const previous = new Map(reminders.filter((r) => r.bookingId === b.id).map((r) => [r.id, r]));
    reminders = reminders.filter((r) => !(r.bookingId === b.id && ['programado', 'pendiente'].includes(r.estado)));
    const channel = user.prefs.channel === 'telefono' ? 'telefono' : 'email';
    for (const offsetH of REMINDER_OFFSETS) {
      const sendAt = new Date(start.getTime() - offsetH * 3600000);
      if (sendAt.getTime() <= Date.now()) continue;
      const id = `rem-${b.id}-${offsetH}-${Math.floor(sendAt.getTime() / 1000)}`;
      if (reminders.some((r) => r.id === id)) continue; // ya enviado/error histórico
      const prev = previous.get(id);
      reminders.push({
        id, bookingId: b.id, userId: user.id, offsetH,
        sendAt: sendAt.toISOString(), channel,
        destinatario: channel === 'telefono' ? user.telefono : user.email,
        plantilla: 'recordatorio-cita',
        estado: prev && prev.estado === 'pendiente' ? 'pendiente' : 'programado',
        createdAt: prev ? prev.createdAt : nowIso(),
        shownAt: prev ? prev.shownAt : null,
        simulatedAt: prev ? prev.simulatedAt : null,
        error: prev && prev.estado === 'pendiente' ? prev.error : null,
      });
    }
  }
  saveCollection('reminders', reminders);
}

// ---------- SMTP sin dependencias (net/tls) ----------
function smtpAddress(value) {
  const m = String(value).match(/<([^>]+)>/);
  return (m ? m[1] : String(value)).trim();
}
function encodeHeader(value) {
  const cleanValue = String(value).replace(/[\r\n]+/g, ' ').trim();
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7F]*$/.test(cleanValue)) return cleanValue;
  return `=?UTF-8?B?${Buffer.from(cleanValue, 'utf8').toString('base64')}?=`;
}
function sendMail({ to, subject, text }) {
  return new Promise((resolve, reject) => {
    if (!smtpConfigured) return reject(new Error('Sin proveedor de correo configurado (SMTP)'));
    const fromAddr = smtpAddress(SMTP.from);
    const toAddr = smtpAddress(to);
    if (!isEmail(fromAddr) || !isEmail(toAddr)) return reject(new Error('Dirección de correo no válida para SMTP'));
    let socket = null;
    let buffer = '';
    let settled = false;
    const waiters = [];
    const fail = (err) => {
      if (settled) return;
      settled = true;
      try { if (socket) socket.destroy(); } catch { /* noop */ }
      reject(err instanceof Error ? err : new Error(String(err)));
    };
    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      let idx;
      while ((idx = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        if (waiters.length) waiters[0].lines.push(line);
        if (/^\d{3} /.test(line) || /^\d{3}$/.test(line)) {
          const waiter = waiters.shift();
          if (waiter) waiter.resolve({ code: Number(line.slice(0, 3)), lines: waiter.lines });
        }
      }
    };
    const readReply = () => new Promise((res) => waiters.push({ lines: [], resolve: res }));
    const command = async (line, expected, label) => {
      socket.write(`${line}\r\n`);
      const reply = await readReply();
      if (!expected.includes(reply.code)) {
        // Nunca incluir el contenido del comando: en AUTH llevaría credenciales.
        throw new Error(`SMTP: respuesta inesperada ${reply.code} en ${label || line.split(' ')[0]}`);
      }
      return reply;
    };
    const attach = (s) => {
      socket = s;
      s.setTimeout(15000, () => fail(new Error('SMTP: tiempo de espera agotado')));
      s.on('data', onData);
      s.on('error', fail);
    };
    (async () => {
      try {
        const greeting = readReply();
        if (SMTP.secure) {
          attach(tls.connect({ host: SMTP.host, port: SMTP.port, servername: SMTP.host }));
          await new Promise((res, rej) => { socket.once('secureConnect', res); socket.once('error', rej); });
        } else {
          attach(net.connect({ host: SMTP.host, port: SMTP.port }));
          await new Promise((res, rej) => { socket.once('connect', res); socket.once('error', rej); });
        }
        const greet = await greeting;
        if (greet.code !== 220) throw new Error(`SMTP: saludo inesperado ${greet.code}`);
        let ehlo = await command('EHLO natalia-lopez-studio', [250]);
        const extensions = ehlo.lines.join('\n').toUpperCase();
        if (!SMTP.secure && extensions.includes('STARTTLS')) {
          await command('STARTTLS', [220]);
          const plain = socket;
          plain.removeAllListeners('data');
          await new Promise((res, rej) => {
            const secureSocket = tls.connect({ socket: plain, servername: SMTP.host }, res);
            secureSocket.once('error', rej);
            attach(secureSocket);
          });
          ehlo = await command('EHLO natalia-lopez-studio', [250]);
        }
        if (SMTP.user) {
          await command('AUTH LOGIN', [334]);
          await command(Buffer.from(SMTP.user, 'utf8').toString('base64'), [334], 'AUTH (usuario)');
          await command(Buffer.from(SMTP.pass, 'utf8').toString('base64'), [235], 'AUTH (contraseña)');
        }
        await command(`MAIL FROM:<${fromAddr}>`, [250]);
        await command(`RCPT TO:<${toAddr}>`, [250, 251]);
        await command('DATA', [354]);
        const body = String(text).replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..');
        const message = [
          `From: ${encodeHeader(SMTP.from)}`,
          `To: ${toAddr}`,
          `Subject: ${encodeHeader(subject)}`,
          `Date: ${new Date().toUTCString()}`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=utf-8',
          'Content-Transfer-Encoding: 8bit',
          '',
          body,
          '.',
          '',
        ].join('\r\n');
        socket.write(message);
        const sent = await readReply();
        if (sent.code !== 250) throw new Error(`SMTP: el servidor rechazó el mensaje (${sent.code})`);
        try { await command('QUIT', [221]); } catch { /* cierre igualmente */ }
        if (!settled) { settled = true; socket.end(); resolve(true); }
      } catch (err) {
        fail(err);
      }
    })();
  });
}

function reminderEmail(booking, user) {
  const [y, m, d] = booking.date.split('-');
  const fecha = `${d}/${m}/${y}`;
  return {
    to: user.email,
    subject: 'Recordatorio de tu cita en Natalia López Studio',
    text: [
      `Hola ${user.nombre}:`,
      '',
      'Te recordamos tu próxima cita en Natalia López Studio.',
      '',
      `Servicio: ${booking.serviceName || 'Cita'}`,
      `Fecha: ${fecha}`,
      `Hora: ${booking.time}`,
      `Código de cita: ${booking.id}`,
      '',
      'Si necesitas cambiarla o cancelarla, entra en la web del estudio o contacta con nosotras.',
      '',
      'Natalia López Studio',
    ].join('\n'),
  };
}

// ---------- Worker de recordatorios ----------
let remindersRunning = false;
async function processReminders() {
  if (remindersRunning) return;
  remindersRunning = true;
  try {
    const reminders = loadCollection('reminders');
    const due = reminders.filter((r) => ['programado', 'pendiente'].includes(r.estado)
      && new Date(r.sendAt).getTime() <= Date.now());
    if (!due.length) return;
    const bookingsById = new Map(loadCollection('bookings').map((b) => [b.id, b]));
    const usersById = new Map(loadUsers().map((u) => [u.id, u]));
    const patches = new Map();
    for (const r of due) {
      const booking = bookingsById.get(r.bookingId);
      const user = usersById.get(r.userId);
      if (!booking || booking.status !== 'confirmada' || bookingStart(booking).getTime() <= Date.now() || !user) {
        patches.set(r.id, { estado: 'cancelado' });
        continue;
      }
      if (r.channel === 'telefono') {
        patches.set(r.id, { estado: 'sin-proveedor', error: 'Sin proveedor SMS/WhatsApp configurado' });
        continue;
      }
      if (!smtpConfigured) {
        patches.set(r.id, { estado: 'pendiente', error: 'Sin proveedor de correo configurado (SMTP)' });
        continue;
      }
      try {
        await sendMail(reminderEmail(booking, { ...user, email: r.destinatario || user.email }));
        patches.set(r.id, { estado: 'enviado', error: null, sentAt: nowIso() });
      } catch (err) {
        patches.set(r.id, { estado: 'error', error: str(err.message, 300) });
        console.error(`[recordatorios] Error enviando ${r.id}: ${err.message}`);
      }
    }
    if (patches.size) {
      // Recargar antes de guardar para no pisar una sincronización concurrente.
      const fresh = loadCollection('reminders').map((r) => (patches.has(r.id)
        && ['programado', 'pendiente'].includes(r.estado) ? { ...r, ...patches.get(r.id) } : r));
      saveCollection('reminders', fresh);
      bumpSyncVersion();
    }
  } catch (err) {
    console.error('[recordatorios]', err);
  } finally {
    remindersRunning = false;
  }
}

// ---------- Sesiones y limitación de intentos ----------
const attempts = new Map();
function rateLimit(key, max = 20, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const list = (attempts.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw httpError(429, 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.');
  list.push(now);
  attempts.set(key, list);
  if (attempts.size > 5000) {
    for (const [k, v] of attempts) if (!v.some((t) => now - t < windowMs)) attempts.delete(k);
  }
}
function clientIp(req) {
  if (TRUST_PROXY && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}
function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) {
      try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* cookie inválida */ }
    }
  }
  return out;
}
function currentUser(req) {
  const token = parseCookies(req).nl_session;
  if (!token) return null;
  const row = db.prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?')
    .get(tokenHash(token), nowSec());
  if (!row) return null;
  const user = loadUsers().find((u) => u.id === row.user_id);
  return user && user.active ? user : null;
}
function setSessionCookie(res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(tokenHash(token), userId, nowSec() + SESSION_DAYS * 24 * 3600);
  res.setHeader('Set-Cookie',
    `nl_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 24 * 3600}${COOKIE_SECURE ? '; Secure' : ''}`);
}
function clearSession(req, res) {
  const token = parseCookies(req).nl_session;
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
  res.setHeader('Set-Cookie',
    `nl_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${COOKIE_SECURE ? '; Secure' : ''}`);
}
function requireUser(req) {
  const user = currentUser(req);
  if (!user) throw httpError(401, 'Inicia sesión para continuar.');
  return user;
}

// ---------- Sincronización (POST /api/sync) ----------
const CATALOG_KEYS = ['services', 'extras', 'avail', 'closures', 'gallery', 'gallerySettings', 'bookingPolicy'];
const sanitizeCatalogKey = {
  services: sanitizeServices,
  extras: sanitizeExtras,
  avail: sanitizeAvail,
  closures: sanitizeClosures,
  gallery: sanitizeGallery,
  gallerySettings: sanitizeGallerySettings,
  bookingPolicy: sanitizeBookingPolicy,
};

function syncAdmin(admin, body) {
  const cat = catalog();
  const nextCat = { ...cat };
  for (const key of CATALOG_KEYS) {
    if (body[key] !== undefined) nextCat[key] = sanitizeCatalogKey[key](body[key]);
  }

  // --- Usuarias (reemplazo validado, sin hashes) ---
  const prevUsers = loadUsers();
  const prevUsersById = new Map(prevUsers.map((u) => [u.id, u]));
  let nextUsers = prevUsers;
  let deletedUsers = [];
  if (body.users !== undefined) {
    const list = checkArray(body.users, 'users', 5000);
    const seenIds = new Set();
    const seenEmails = new Set();
    nextUsers = list.map((entry) => {
      if (!isObj(entry)) throw httpError(400, 'Usuaria no válida.');
      const id = str(entry.id, 100) || newId('u');
      if (seenIds.has(id)) throw httpError(400, 'Hay identificadores de usuaria duplicados.');
      seenIds.add(id);
      const prev = prevUsersById.get(id);
      const nombre = str(entry.nombre, 160);
      const email = str(entry.email, 200).toLowerCase();
      const telefono = str(entry.telefono, 40);
      if (nombre.length < 2) throw httpError(400, 'Cada usuaria necesita un nombre válido.');
      if (!isEmail(email)) throw httpError(400, `Email no válido para «${nombre}».`);
      if (seenEmails.has(email)) throw httpError(409, 'Ya existe otra cuenta con ese email.');
      seenEmails.add(email);
      if (telefono && !normalizePhone(telefono)) throw httpError(400, `Teléfono no válido para «${nombre}».`);
      let hash = prev ? prev._hash : null;
      if (entry.newPassword !== undefined && entry.newPassword !== null && entry.newPassword !== '') {
        if (String(entry.newPassword).length < 8) throw httpError(400, 'La nueva contraseña debe tener al menos 8 caracteres.');
        hash = hashPassword(String(entry.newPassword));
      }
      if (!hash) hash = hashPassword(crypto.randomBytes(24).toString('base64url')); // desconocida: usar «olvidé mi contraseña»
      return {
        id, nombre, telefono, email,
        role: entry.role === 'admin' ? 'admin' : 'client',
        active: entry.active !== false,
        created: prev ? prev.created : (str(entry.created, 40) || nowIso()),
        prefs: sanitizePrefs(entry.prefs, prev ? prev.prefs : undefined),
        consent: sanitizeConsent(entry.consent, prev ? prev.consent : false),
        _hash: hash,
        _passwordChanged: Boolean(prev && entry.newPassword),
      };
    });
    const self = nextUsers.find((u) => u.id === admin.id);
    if (!self) throw httpError(409, 'No puedes eliminar tu propia cuenta de administración.');
    if (self.role !== 'admin' || !self.active) throw httpError(409, 'No puedes desactivarte ni quitarte el rol de administración.');
    if (!nextUsers.some((u) => u.role === 'admin' && u.active)) throw httpError(409, 'Debe quedar al menos un administrador activo.');
    deletedUsers = prevUsers.filter((u) => !seenIds.has(u.id));
  }

  // --- Citas (reemplazo validado) ---
  const prevBookings = loadCollection('bookings');
  const prevBookingsById = new Map(prevBookings.map((b) => [b.id, b]));
  let nextBookings = prevBookings;
  let deletedBookings = [];
  if (body.bookings !== undefined) {
    const list = checkArray(body.bookings, 'bookings', 10000).filter((b) => !(isObj(b) && b.busy));
    nextBookings = list.map((entry) => {
      const b = sanitizeBookingBase(entry);
      const prev = prevBookingsById.get(b.id);
      if (!b.origen) b.origen = prev ? prev.origen : 'admin';
      if (!prev) b.created = str(entry.created, 40) || nowIso();
      if (b.cobrado === null) b.cobradoAt = null;
      else if (!b.cobradoAt) b.cobradoAt = prev && prev.cobrado === b.cobrado && prev.cobradoAt ? prev.cobradoAt : nowIso();
      return b;
    });
    checkUniqueIds(nextBookings, 'bookings');
    for (const b of nextBookings) {
      // Solo se valida hueco en citas nuevas o con fecha/hora/estado/duración
      // cambiados: las existentes afectadas por un cierre nuevo se conservan.
      if (b.status === 'confirmada' && bookingChanged(b, prevBookingsById.get(b.id))) {
        checkSchedule(b, nextCat.avail, nextCat.closures);
        checkOverlap(b, nextBookings);
        checkHoldOverlap(b);
      }
    }
    const nextIds = new Set(nextBookings.map((b) => b.id));
    deletedBookings = prevBookings.filter((b) => !nextIds.has(b.id));
  }

  // --- Notificaciones (reemplazo validado) ---
  let nextNotifications = null;
  if (body.notifications !== undefined) {
    nextNotifications = checkArray(body.notifications, 'notifications', 10000).map(sanitizeNotificationBase);
    checkUniqueIds(nextNotifications, 'notifications');
  }

  // --- Persistir ---
  for (const key of CATALOG_KEYS) if (body[key] !== undefined) setState(key, nextCat[key]);
  if (body.users !== undefined) {
    saveUsers(nextUsers);
    for (const u of deletedUsers) {
      db.prepare('DELETE FROM sessions WHERE user_id = ?').run(u.id);
      db.prepare('DELETE FROM reset_tokens WHERE user_id = ?').run(u.id);
      const reminders = loadCollection('reminders').filter((r) => r.userId !== u.id);
      saveCollection('reminders', reminders);
    }
    for (const u of nextUsers) {
      if (u._passwordChanged || !u.active) db.prepare('DELETE FROM sessions WHERE user_id = ?').run(u.id);
    }
  }
  if (body.bookings !== undefined) saveCollection('bookings', nextBookings);
  if (nextNotifications) saveCollection('notifications', nextNotifications);

  if (body.bookings !== undefined || body.users !== undefined) {
    regenerateReminders(nextBookings, deletedBookings);
  }
}

function syncClient(user, body) {
  const cat = catalog();
  for (const key of CATALOG_KEYS) {
    if (body[key] !== undefined && canonical(body[key]) !== canonical(cat[key])) {
      throw httpError(403, 'No tienes permiso para modificar el catálogo, el horario ni la galería.');
    }
  }

  // --- Perfil propio vía users=[ella] ---
  let me = user;
  if (body.users !== undefined) {
    const list = checkArray(body.users, 'users', 5000);
    if (list.length !== 1 || !isObj(list[0]) || str(list[0].id, 100) !== user.id) {
      throw httpError(403, 'Solo puedes modificar tu propio perfil.');
    }
    const entry = list[0];
    const nombre = str(entry.nombre, 160);
    const telefono = str(entry.telefono, 40);
    const email = str(entry.email, 200).toLowerCase();
    if (nombre.length < 2) throw httpError(400, 'Indica tu nombre completo.');
    if (!normalizePhone(telefono)) throw httpError(400, 'Indica un teléfono válido.');
    if (!isEmail(email)) throw httpError(400, 'Indica un email válido.');
    const others = loadUsers().filter((u) => u.id !== user.id);
    if (others.some((u) => u.email === email)) throw httpError(409, 'Ya existe otra cuenta con ese email.');
    if (others.some((u) => normalizePhone(u.telefono) === normalizePhone(telefono))) {
      throw httpError(409, 'Ya existe otra cuenta con ese teléfono.');
    }
    me = {
      ...user, nombre, telefono, email,
      prefs: sanitizePrefs(entry.prefs, user.prefs),
      // rol y active no los puede tocar la clienta
      role: user.role, active: user.active,
    };
    saveUsers(loadUsers().map((u) => (u.id === user.id ? me : u)));
  }

  // --- Citas propias ---
  const allBookings = loadCollection('bookings');
  const prevById = new Map(allBookings.map((b) => [b.id, b]));
  let deletedOwn = [];
  let ownNext = null;
  const holdToken = str(body.holdToken, 200);
  const activeHold = holdToken ? holdFromToken(holdToken) : null;
  if (body.bookings !== undefined) {
    const servicesById = new Map(cat.services.map((s) => [s.id, s]));
    const extrasById = new Map(cat.extras.map((s) => [s.id, s]));
    const list = checkArray(body.bookings, 'bookings', 10000).filter((b) => !(isObj(b) && b.busy));
    ownNext = list.map((entry) => {
      if (!isObj(entry)) throw httpError(400, 'Cita no válida.');
      const id = str(entry.id, 100) || newId('b');
      const prev = prevById.get(id);
      if (prev && prev.userId !== user.id) throw httpError(403, 'No puedes modificar citas de otra clienta.');
      if (!prev && entry.userId != null && entry.userId !== '' && str(entry.userId, 100) !== user.id) {
        throw httpError(403, 'No puedes crear citas para otra clienta.');
      }
      const service = servicesById.get(str(entry.serviceId, 80));
      if (!service || !service.active) throw httpError(400, 'El servicio elegido no está disponible.');
      const extraIds = Array.isArray(entry.extraIds)
        ? [...new Set(entry.extraIds.map((x) => str(x, 80)).filter(Boolean))].slice(0, 30) : [];
      const extras = extraIds.map((extraId) => {
        const extra = extrasById.get(extraId);
        if (!extra || extra.active === false) throw httpError(400, 'Uno de los complementos elegidos no está disponible.');
        return extra;
      });
      if (!validDate(entry.date) || !validTime(entry.time)) throw httpError(400, 'Fecha u hora de cita no válida.');
      if (!BOOKING_STATUS.includes(entry.status)) throw httpError(400, 'Estado de cita no válido.');
      if (entry.status === 'completada' && (!prev || prev.status !== 'completada')) {
        throw httpError(403, 'No puedes marcar una cita como completada.');
      }
      return {
        id,
        serviceId: service.id,
        serviceName: service.name,
        extraIds,
        extraNames: extras.map((e) => e.name),
        date: entry.date,
        time: entry.time,
        duration: service.duration + extras.reduce((sum, e) => sum + e.duration, 0),
        total: round2(service.price + extras.reduce((sum, e) => sum + e.price, 0)),
        desde: Boolean(service.desde),
        nombre: me.nombre, telefono: me.telefono, email: me.email,
        userId: user.id,
        origen: prev ? prev.origen : (str(entry.origen, 30) || 'web'),
        status: entry.status,
        created: prev ? prev.created : nowIso(),
        calSeq: Number.isInteger(Number(entry.calSeq)) && Number(entry.calSeq) >= 0
          ? Number(entry.calSeq) : (prev ? prev.calSeq : 0),
        cobrado: prev ? prev.cobrado : null, // la clienta no toca lo cobrado
        cobradoAt: prev ? prev.cobradoAt : null,
        notes: str(entry.notes, 1000),
      };
    });
    checkUniqueIds(ownNext, 'bookings');
    // Política de cambios: reprogramar/cancelar/eliminar (o cambiar el
    // tratamiento) exige la antelación configurada por administración.
    const policy = cat.bookingPolicy;
    const nextById = new Map(ownNext.map((b) => [b.id, b]));
    for (const prev of allBookings.filter((b) => b.userId === user.id)) {
      if (prev.status !== 'confirmada') continue;
      const next = nextById.get(prev.id);
      const changed = !next || next.status !== 'confirmada'
        || next.date !== prev.date || next.time !== prev.time
        || next.serviceId !== prev.serviceId
        || canonical(next.extraIds) !== canonical(prev.extraIds);
      if (!changed) continue;
      const msLeft = bookingStart(prev).getTime() - Date.now();
      if (msLeft > 0 && msLeft < policy.minNoticeHours * 3600000) {
        throw httpError(409,
          `Tu cita está dentro del plazo de cambios del estudio (${policy.minNoticeHours} h de antelación). Contacta con el estudio para revisar el cambio.`,
          'policy-notice');
      }
    }
    if (activeHold) {
      const matches = ownNext.some((b) => b.status === 'confirmada'
        && b.serviceId === activeHold.service_id
        && canonical(b.extraIds) === canonical(JSON.parse(activeHold.extra_ids || '[]'))
        && b.date === activeHold.date && b.time === activeHold.time);
      if (!matches) {
        throw httpError(409,
          'La retención temporal no coincide con la reserva que intentas confirmar. Vuelve a elegir fecha y hora.',
          'hold-mismatch');
      }
    }
    const others = allBookings.filter((b) => b.userId !== user.id);
    for (const b of ownNext) {
      const prev = prevById.get(b.id);
      const changed = bookingChanged(b, prev)
        || (prev && (prev.serviceId !== b.serviceId || canonical(prev.extraIds) !== canonical(b.extraIds)));
      if (!changed) continue;
      if (b.status !== 'confirmada') continue;
      if (bookingStart(b).getTime() <= Date.now()) {
        throw httpError(409, 'No se puede reservar en una fecha u hora pasada.');
      }
      checkSchedule(b, cat.avail, cat.closures);
      checkOverlap(b, [...others, ...ownNext]);
      checkHoldOverlap(b, activeHold ? activeHold.token_hash : null);
    }
    const nextIds = new Set(ownNext.map((b) => b.id));
    deletedOwn = allBookings.filter((b) => b.userId === user.id && !nextIds.has(b.id));
    saveCollection('bookings', [...others, ...ownNext]);
    if (activeHold) {
      db.prepare('DELETE FROM booking_holds WHERE token_hash = ?').run(activeHold.token_hash);
    }
  }

  // --- Notificaciones propias (aviso de llegada tarde) ---
  if (body.notifications !== undefined) {
    const all = loadCollection('notifications');
    const prevByIdN = new Map(all.map((n) => [n.id, n]));
    const myBookingIds = new Set(loadCollection('bookings')
      .filter((b) => b.userId === user.id).map((b) => b.id));
    const list = checkArray(body.notifications, 'notifications', 10000);
    const ownNextN = list.map((entry) => {
      if (!isObj(entry)) throw httpError(400, 'Notificación no válida.');
      const id = str(entry.id, 100) || newId('n');
      const prev = prevByIdN.get(id);
      if (prev && prev.userId !== user.id) throw httpError(403, 'No puedes modificar notificaciones de otra clienta.');
      if (!prev && entry.userId != null && entry.userId !== '' && str(entry.userId, 100) !== user.id) {
        throw httpError(403, 'No puedes crear notificaciones para otra clienta.');
      }
      const n = sanitizeNotificationBase({ ...entry, id });
      if (n.bookingId && !myBookingIds.has(n.bookingId)) {
        throw httpError(403, 'Esa cita no es tuya.');
      }
      n.userId = user.id;
      n.nombre = me.nombre; n.telefono = me.telefono; n.email = me.email;
      if (!prev) {
        n.estado = n.estado === 'anulado' ? 'anulado' : 'sin-leer';
        n.createdAt = nowIso();
      } else if (n.estado === 'anulado') {
        n.estado = 'anulado'; // la clienta sí puede anular su aviso
        n.createdAt = prev.createdAt;
      } else {
        // leido/resuelto lo marca administración: se preserva su estado
        n.estado = prev.estado === 'anulado' ? 'sin-leer' : prev.estado;
        n.createdAt = prev.createdAt;
      }
      n.sinLeer = n.estado === 'sin-leer';
      n.updatedAt = nowIso();
      return n;
    });
    checkUniqueIds(ownNextN, 'notifications');
    const othersN = all.filter((n) => n.userId !== user.id);
    saveCollection('notifications', [...othersN, ...ownNextN]);
  }

  if (ownNext || body.users !== undefined) {
    const mine = loadCollection('bookings').filter((b) => b.userId === user.id);
    regenerateReminders(mine, deletedOwn);
  }
  return me;
}

function handleSync(user, body) {
  if (!isObj(body)) throw httpError(400, 'Datos no válidos.');
  const rawBase = body.baseSyncVersion !== undefined ? body.baseSyncVersion : body.syncVersion;
  const hasBase = rawBase !== undefined && rawBase !== null && rawBase !== '';
  const baseVersion = hasBase ? Number(rawBase) : null;
  if (user.role === 'admin' && (!hasBase || !Number.isInteger(baseVersion) || baseVersion < 0)) {
    throw httpError(409,
      'Falta la versión de sincronización del backoffice. Recarga los datos antes de guardar.',
      'sync-conflict');
  }
  if (hasBase && (!Number.isInteger(baseVersion) || baseVersion < 0)) {
    throw httpError(400, 'Versión de sincronización no válida.');
  }
  db.exec('BEGIN IMMEDIATE');
  try {
    const current = syncMeta();
    if (hasBase && baseVersion !== current.syncVersion) {
      const err = httpError(409,
        'Otra sesión ha guardado cambios desde que abriste esta pantalla. No hemos sobrescrito nada: recarga los datos, revisa el cambio y vuelve a aplicarlo si sigue haciendo falta.',
        'sync-conflict');
      err.syncVersion = current.syncVersion;
      err.syncUpdatedAt = current.syncUpdatedAt;
      throw err;
    }
    if (user.role === 'admin') syncAdmin(user, body);
    else syncClient(user, body);
    bumpSyncVersion();
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* sin transacción activa */ }
    throw err;
  }
  const fresh = loadUsers().find((u) => u.id === user.id) || user;
  return { ok: true, ...bootstrapFor(fresh) };
}

// ---------- Autenticación ----------
function handleRegister(req, res, body) {
  const nombre = str(body.nombre, 160);
  const telefono = str(body.telefono, 40);
  const email = str(body.email, 200).toLowerCase();
  const password = String(body.password || '');
  rateLimit(`register:${clientIp(req)}:${email}`, 10);
  if (nombre.length < 2) throw httpError(400, 'Indica tu nombre completo.');
  if (!normalizePhone(telefono)) throw httpError(400, 'Indica un teléfono válido (9 dígitos, con o sin +34).');
  if (!isEmail(email)) throw httpError(400, 'Indica un email válido.');
  if (password.length < 8) throw httpError(400, 'La contraseña debe tener al menos 8 caracteres.');
  if (body.consent !== true) throw httpError(400, 'Debes aceptar la política de privacidad para crear tu cuenta.');
  const users = loadUsers();
  if (users.some((u) => u.email === email)) throw httpError(409, 'Ya existe una cuenta con ese email. Inicia sesión.');
  if (users.some((u) => normalizePhone(u.telefono) === normalizePhone(telefono))) {
    throw httpError(409, 'Ya existe una cuenta con ese teléfono. Inicia sesión.');
  }
  const user = {
    id: newId('u'), nombre, telefono, email, role: 'client', active: true,
    created: nowIso(),
    prefs: { recordatorios: Boolean(body.remConsent), channel: 'email' },
    consent: { privacidad: true, recordatorios: Boolean(body.remConsent), at: Date.now() },
    _hash: hashPassword(password),
  };
  db.exec('BEGIN IMMEDIATE');
  try {
    saveUsers([...users, user]);
    // Vincular citas previas sin usuaria por email o teléfono.
    const bookings = loadCollection('bookings');
    const linked = [];
    const nextBookings = bookings.map((b) => {
      if (!b.userId && (b.email === email || normalizePhone(b.telefono) === normalizePhone(telefono))) {
        const updated = { ...b, userId: user.id };
        linked.push(updated);
        return updated;
      }
      return b;
    });
    if (linked.length) {
      saveCollection('bookings', nextBookings);
      regenerateReminders(linked);
    }
    bumpSyncVersion();
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* noop */ }
    throw err;
  }
  setSessionCookie(res, user.id);
  return { status: 201, data: { ok: true, user: publicUser(user) } };
}
function handleLogin(req, res, body) {
  const email = str(body.email, 200).toLowerCase();
  rateLimit(`login:${clientIp(req)}:${email}`, 20);
  const user = loadUsers().find((u) => u.email === email);
  if (!user || !verifyPassword(String(body.password || ''), user._hash)) {
    throw httpError(401, 'Email o contraseña incorrectos.');
  }
  if (!user.active) throw httpError(403, 'Tu cuenta está desactivada. Contacta con el estudio.');
  setSessionCookie(res, user.id);
  return { status: 200, data: { ok: true, user: publicUser(user) } };
}
async function handleForgot(req, body) {
  const email = str(body.email, 200).toLowerCase();
  rateLimit(`forgot:${clientIp(req)}:${email}`, 10);
  const user = loadUsers().find((u) => u.email === email && u.active);
  if (user) {
    const token = crypto.randomBytes(32).toString('base64url');
    db.prepare('DELETE FROM reset_tokens WHERE user_id = ?').run(user.id);
    db.prepare('INSERT INTO reset_tokens (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .run(tokenHash(token), user.id, nowSec() + 3600);
    if (smtpConfigured) {
      const link = PUBLIC_URL ? `${PUBLIC_URL}/?reset=${token}` : `/?reset=${token}`;
      try {
        await sendMail({
          to: user.email,
          subject: 'Restablece tu contraseña — Natalia López Studio',
          text: [
            `Hola ${user.nombre}:`,
            '',
            'Has pedido restablecer tu contraseña de Natalia López Studio.',
            'Abre este enlace para elegir una nueva (caduca en 1 hora):',
            '',
            link,
            '',
            'Si no lo has pedido tú, ignora este mensaje.',
          ].join('\n'),
        });
      } catch (err) {
        console.error(`[auth] No se pudo enviar el correo de restablecimiento: ${err.message}`);
      }
    } else {
      console.warn('[auth] Petición de restablecimiento sin SMTP configurado: no se envió ningún correo.');
    }
  }
  // Respuesta genérica siempre, exista o no la cuenta.
  return { status: 200, data: { ok: true, message: 'Si existe una cuenta con ese email, te enviaremos un enlace para restablecer tu contraseña.' } };
}
function handleReset(body) {
  const token = String(body.token || '');
  const password = String(body.password || '');
  if (password.length < 8) throw httpError(400, 'La contraseña debe tener al menos 8 caracteres.');
  const row = token && db.prepare('SELECT user_id FROM reset_tokens WHERE token_hash = ? AND expires_at > ?')
    .get(tokenHash(token), nowSec());
  if (!row) throw httpError(400, 'El enlace de restablecimiento no es válido o ha caducado. Pide uno nuevo.');
  const users = loadUsers();
  const user = users.find((u) => u.id === row.user_id);
  if (!user) throw httpError(400, 'El enlace de restablecimiento no es válido o ha caducado. Pide uno nuevo.');
  user._hash = hashPassword(password);
  saveUsers(users);
  db.prepare('DELETE FROM reset_tokens WHERE user_id = ?').run(user.id);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
  return { status: 200, data: { ok: true } };
}
function handlePasswordChange(req, user, body) {
  if (!verifyPassword(String(body.current || ''), user._hash)) {
    throw httpError(401, 'La contraseña actual no es correcta.');
  }
  const next = String(body.new || '');
  if (next.length < 8) throw httpError(400, 'La nueva contraseña debe tener al menos 8 caracteres.');
  const users = loadUsers();
  const me = users.find((u) => u.id === user.id);
  me._hash = hashPassword(next);
  saveUsers(users);
  const token = parseCookies(req).nl_session;
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(user.id, tokenHash(token || ''));
  return { status: 200, data: { ok: true } };
}
function handleDeleteAccount(req, res, user, body) {
  if (!verifyPassword(String(body.password || ''), user._hash)) {
    throw httpError(401, 'La contraseña no es correcta.');
  }
  const users = loadUsers();
  if (user.role === 'admin' && user.active
    && users.filter((u) => u.role === 'admin' && u.active).length <= 1) {
    throw httpError(409, 'No puedes borrar la cuenta del último administrador activo.');
  }
  db.exec('BEGIN IMMEDIATE');
  try {
    saveUsers(users.filter((u) => u.id !== user.id));
    saveCollection('bookings', loadCollection('bookings').filter((b) => b.userId !== user.id));
    saveCollection('reminders', loadCollection('reminders').filter((r) => r.userId !== user.id));
    saveCollection('notifications', loadCollection('notifications').filter((n) => n.userId !== user.id));
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);
    db.prepare('DELETE FROM reset_tokens WHERE user_id = ?').run(user.id);
    bumpSyncVersion();
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { /* noop */ }
    throw err;
  }
  clearSession(req, res);
  return { status: 200, data: { ok: true } };
}

// ---------- HTTP ----------
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
  + "font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; "
  + "frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
function securityHeaders(res) {
  res.setHeader('Content-Security-Policy', CSP);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
}
function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    let tooBig = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) { tooBig = true; chunks.length = 0; return; }
      if (!tooBig) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooBig) return reject(httpError(413, 'La petición es demasiado grande (máximo 8 MB).'));
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text) return resolve({});
      try {
        const parsed = JSON.parse(text);
        resolve(isObj(parsed) ? parsed : {});
      } catch { reject(httpError(400, 'Datos no válidos.')); }
    });
    req.on('error', reject);
  });
}

async function handleApi(req, res, url) {
  const method = req.method;
  const p = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
  const needsBody = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const body = needsBody ? await readBody(req) : {};

  if (p === '/api/health' && method === 'GET') return sendJson(res, 200, { ok: true, mode: 'real' });
  if (p === '/api/bootstrap' && method === 'GET') return sendJson(res, 200, bootstrapFor(currentUser(req)));
  if (p === '/api/auth/register' && method === 'POST') {
    const r = handleRegister(req, res, body);
    return sendJson(res, r.status, r.data);
  }
  if (p === '/api/auth/login' && method === 'POST') {
    const r = handleLogin(req, res, body);
    return sendJson(res, r.status, r.data);
  }
  if (p === '/api/auth/logout' && method === 'POST') {
    clearSession(req, res);
    return sendJson(res, 200, { ok: true });
  }
  if (p === '/api/auth/forgot' && method === 'POST') {
    const r = await handleForgot(req, body);
    return sendJson(res, r.status, r.data);
  }
  if (p === '/api/auth/reset' && method === 'POST') {
    const r = handleReset(body);
    return sendJson(res, r.status, r.data);
  }
  if (p === '/api/auth/password' && method === 'POST') {
    const r = handlePasswordChange(req, requireUser(req), body);
    return sendJson(res, r.status, r.data);
  }
  if (p === '/api/auth/account' && method === 'DELETE') {
    const r = handleDeleteAccount(req, res, requireUser(req), body);
    return sendJson(res, r.status, r.data);
  }
  if (p === '/api/holds' && method === 'POST') {
    return sendJson(res, 201, createHold(req, body));
  }
  if (p === '/api/holds/release' && method === 'POST') {
    return sendJson(res, 200, releaseHold(body));
  }
  if (p === '/api/sync' && method === 'POST') {
    return sendJson(res, 200, handleSync(requireUser(req), body));
  }
  throw httpError(404, 'Ruta no encontrada.');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
const ICON_PATHS = new Set(['/icon-192.png', '/icon-512.png', '/icon-maskable-512.png', '/apple-touch-icon.png']);
function sendFile(req, res, file, contentType, cacheControl) {
  const data = fs.readFileSync(file);
  res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': data.length, 'Cache-Control': cacheControl });
  res.end(req.method === 'HEAD' ? undefined : data);
}
function serveStatic(req, res, pathname) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { decoded = pathname; }
  const rel = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  const insidePublic = file === PUBLIC_DIR || file.startsWith(PUBLIC_DIR + path.sep);
  if (insidePublic && fs.existsSync(file) && fs.statSync(file).isFile()) {
    const isIcon = ICON_PATHS.has(decoded);
    return sendFile(req, res, file, MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      isIcon ? 'public, max-age=86400' : 'no-cache');
  }
  // Iconos PWA sin binarios en el repo: public/assets/<nombre>.b64
  if (ICON_PATHS.has(decoded)) {
    const b64File = path.join(PUBLIC_DIR, 'assets', `${path.basename(decoded)}.b64`);
    if (fs.existsSync(b64File)) {
      const data = Buffer.from(fs.readFileSync(b64File, 'utf8').replace(/\s+/g, ''), 'base64');
      res.writeHead(200, { 'Content-Type': 'image/png', 'Content-Length': data.length, 'Cache-Control': 'public, max-age=86400' });
      return res.end(req.method === 'HEAD' ? undefined : data);
    }
  }
  // SPA: rutas sin extensión devuelven el index; el resto, 404.
  if (!path.extname(rel)) {
    const index = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(index)) return sendFile(req, res, index, MIME['.html'], 'no-cache');
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
  return res.end(req.method === 'HEAD' ? undefined : 'No encontrado');
}

const server = http.createServer(async (req, res) => {
  securityHeaders(res);
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else if (req.method === 'GET' || req.method === 'HEAD') {
      serveStatic(req, res, url.pathname);
    } else {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'Método no permitido.' }));
    }
  } catch (err) {
    const status = err.status || 500;
    if (status >= 500) console.error('[error]', err);
    if (!res.headersSent) {
      const payload = { error: status >= 500 ? 'Ha ocurrido un error. Inténtalo de nuevo.' : err.message };
      if (err.code) payload.code = err.code;
      if (err.syncVersion !== undefined) payload.syncVersion = err.syncVersion;
      if (err.syncUpdatedAt !== undefined) payload.syncUpdatedAt = err.syncUpdatedAt;
      sendJson(res, status, payload);
    } else res.end();
  }
});

// Limpieza periódica de sesiones y tokens caducados.
setInterval(() => {
  try {
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowSec());
    db.prepare('DELETE FROM reset_tokens WHERE expires_at <= ?').run(nowSec());
    cleanupHolds();
  } catch { /* noop */ }
}, 3600 * 1000).unref();

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`Natalia López Studio escuchando en http://${HOST}:${PORT}`);
    console.log(`  Base de datos: ${DB_PATH}`);
    console.log(`  URL pública: ${PUBLIC_URL || '(no definida; define PUBLIC_URL para los enlaces de correo)'}`);
    console.log(`  Correo SMTP: ${smtpConfigured ? `configurado (${SMTP.host}:${SMTP.port})` : 'sin configurar (los recordatorios por email quedarán pendientes)'}`);
    console.log('  SMS/WhatsApp/push: sin proveedor contratado (se marcarán como sin-proveedor).');
    processReminders();
    setInterval(processReminders, 60 * 1000).unref();
  });
}
module.exports = { server, db };
