/* Pruebas de integración HTTP/API contra un servidor temporal con BD en /tmp. */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tmp = mkdtempSync(path.join(tmpdir(), 'nl-test-'));
const port = 3100 + Math.floor(Math.random() * 500);
const base = `http://127.0.0.1:${port}`;
let passed = 0, failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; console.log('  ok', name); }
  else { failed++; console.log('  FALLO', name, extra); }
}
const env = {
  ...process.env, PORT: String(port), HOST: '127.0.0.1',
  DATABASE_PATH: path.join(tmp, 'app.db'),
  SESSION_SECRET: 'secreto-de-prueba-no-usar-en-produccion-0123456789',
  ADMIN_NAME: 'Administración', ADMIN_EMAIL: 'admin@ejemplo.es',
  ADMIN_PASSWORD: 'admin-prueba-123', TZ: 'Europe/Madrid',
};
const server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
server.stdout.on('data', d => serverLog += d);
server.stderr.on('data', d => serverLog += d);

function client() {
  let cookie = '';
  return {
    async req(method, url, body) {
      const res = await fetch(base + url, {
        method,
        headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const set = res.headers.get('set-cookie');
      if (set) cookie = set.split(';')[0];
      const text = await res.text();
      let json = null; try { json = JSON.parse(text); } catch {}
      return { status: res.status, json, text, headers: res.headers };
    },
  };
}
const iso = d => d.toISOString().slice(0, 10);
function futureOpenDay(daysAhead) {
  const d = new Date(); d.setDate(d.getDate() + daysAhead);
  while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return iso(d);
}

try {
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(base + '/api/health'); if (r.ok) break; } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  const anon = client(), ana = client(), bea = client(), admin = client();

  let r = await anon.req('GET', '/api/health');
  check('health modo real', r.status === 200 && r.json.mode === 'real');
  r = await anon.req('GET', '/api/bootstrap');
  check('bootstrap anónimo con tarifa real 12+12', r.json.services.length === 12 && r.json.extras.length === 12);
  check('galería semilla de muestras sin foto real', r.json.gallery.length === 4 && r.json.gallery.every(g => g.sample && !g.image));
  check('anónimo sin datos personales', r.json.users.length === 0 && r.json.bookings.every(b => b.busy && !b.nombre));
  check('horario Lun-Sáb 10-20', r.json.avail.open === '10:00' && r.json.avail.close === '20:00' && r.json.avail.days.length === 6);
  check('política de cambios por defecto editable (24 h)', r.json.bookingPolicy.minNoticeHours === 24 && /24 horas/.test(r.json.bookingPolicy.text));
  check('canal recordatorios honesto sin SMTP', r.json.reminderEmailConfigured === false);
  check('versión de sincronización y retenciones en bootstrap', Number.isInteger(r.json.syncVersion) && Array.isArray(r.json.holds));
  r = await anon.req('POST', '/api/sync', { bookings: [] });
  check('sync sin sesión 401', r.status === 401);

  r = await ana.req('POST', '/api/auth/register', { nombre: 'Ana Prueba', telefono: '600111222', email: 'ana@ejemplo.es', password: 'clave-ana-123', consent: true, remConsent: true });
  check('registro clienta', (r.status === 200 || r.status === 201) && r.json.user.role === 'client', JSON.stringify(r.json));
  r = await ana.req('POST', '/api/auth/register', { nombre: 'Ana Otra', telefono: '600111333', email: 'ana@ejemplo.es', password: 'clave-ana-123', consent: true });
  check('registro email duplicado 409', r.status === 409);
  r = await bea.req('POST', '/api/auth/register', { nombre: 'Bea Prueba', telefono: '+34 600 222 333', email: 'bea@ejemplo.es', password: 'clave-bea-123', consent: true, remConsent: false });
  check('registro segunda clienta', r.status === 200 || r.status === 201);

  // Retención temporal: una visitante retiene, otra no puede ocupar el hueco.
  const holdDay = futureOpenDay(11);
  r = await anon.req('POST', '/api/holds', { serviceId: 'man-sin', extraIds: [], date: holdDay, time: '10:00' });
  check('visitante retiene hueco 10 min', r.status === 201 && !!r.json.holdToken && !!r.json.expiresAt, JSON.stringify(r.json));
  const firstHold = r.json.holdToken;
  r = await anon.req('POST', '/api/holds', { serviceId: 'man-sin', extraIds: [], date: holdDay, time: '10:00' });
  check('segunda retención solapada rechazada', r.status === 409 && r.json.code === 'slot-held', JSON.stringify(r.json));
  r = await anon.req('GET', '/api/bootstrap');
  check('retención visible anonimizada en bootstrap', r.json.holds.length === 1 && r.json.holds[0].busy && !r.json.holds[0].nombre);
  r = await anon.req('POST', '/api/holds/release', { holdToken: firstHold });
  check('liberar retención', r.status === 200);
  r = await anon.req('POST', '/api/holds', { serviceId: 'man-sin', extraIds: [], date: holdDay, time: '10:00' });
  check('hueco libre tras liberar', r.status === 201 && !!r.json.holdToken);
  const anaHold = r.json.holdToken;

  const day = futureOpenDay(9);
  let boot = (await ana.req('GET', '/api/bootstrap')).json;
  const booking = {
    id: 'NL-TEST1', serviceId: 'man-gel', serviceName: 'x', extraIds: ['na-francesa'], extraNames: [],
    date: day, time: '10:00', duration: 1, total: 0, nombre: 'Ana Prueba', telefono: '600111222',
    email: 'ana@ejemplo.es', userId: boot.user.id, origen: 'online', status: 'confirmada',
    created: Date.now(), calSeq: 0, cobrado: 999,
  };
  r = await ana.req('POST', '/api/sync', { bookings: [booking], notifications: [], users: [boot.user] });
  check('reserva clienta aceptada', r.status === 200, JSON.stringify(r.json).slice(0, 300));
  const saved = r.json.bookings.find(b => b.id === 'NL-TEST1');
  check('servidor recalcula duración/total y oculta cobrado', saved && saved.duration === 100 && Math.abs(saved.total - 25.5) < 0.01 && !('cobrado' in saved), JSON.stringify(saved));
  check('recordatorios 24/12/1 programados', r.json.reminders.filter(x => x.bookingId === 'NL-TEST1').length === 3);
  boot = (await ana.req('GET', '/api/bootstrap')).json;
  const heldBooking = {
    id: 'NL-HELD1', serviceId: 'man-sin', serviceName: 'x', extraIds: [], extraNames: [],
    date: holdDay, time: '10:00', duration: 1, total: 0, nombre: 'Ana Prueba', telefono: '600111222',
    email: 'ana@ejemplo.es', userId: boot.user.id, origen: 'online', status: 'confirmada',
    created: Date.now(), calSeq: 0,
  };
  r = await ana.req('POST', '/api/sync', {
    baseSyncVersion: boot.syncVersion, holdToken: anaHold,
    bookings: [...boot.bookings.filter(b => !b.busy), heldBooking],
    notifications: boot.notifications, users: [boot.user],
  });
  check('confirmación con retención aceptada', r.status === 200 && r.json.bookings.some(b => b.id === 'NL-HELD1'), JSON.stringify(r.json).slice(0, 300));
  check('retención consumida al confirmar', r.json.holds.length === 0);

  boot = (await bea.req('GET', '/api/bootstrap')).json;
  check('otra clienta solo ve hueco ocupado anonimizado', boot.bookings.some(b => b.busy && b.date === day) && !boot.bookings.some(b => b.nombre === 'Ana Prueba'));
  const clash = { ...booking, id: 'NL-TEST2', userId: boot.user.id, nombre: 'Bea Prueba', email: 'bea@ejemplo.es', telefono: '600222333' };
  r = await bea.req('POST', '/api/sync', { bookings: [clash], notifications: [], users: [boot.user] });
  check('solape rechazado 409', r.status === 409, String(r.status));
  r = await bea.req('POST', '/api/sync', { services: [] });
  check('clienta no toca catálogo 403', r.status === 403);

  boot = (await ana.req('GET', '/api/bootstrap')).json;
  const notif = {
    id: 'not-test1', type: 'llegada-tarde', bookingId: 'NL-TEST1', userId: boot.user.id,
    delayMin: 15, plus: false, message: 'Hay tráfico', estado: 'sin-leer', sinLeer: true,
    nombre: 'Ana Prueba', telefono: '600111222', email: 'ana@ejemplo.es',
    serviceName: 'Manicura rusa con gel', date: day, time: '10:00',
    createdAt: Date.now(), updatedAt: Date.now(), history: [],
  };
  r = await ana.req('POST', '/api/sync', { bookings: boot.bookings.filter(b => !b.busy), notifications: [notif], users: [boot.user] });
  check('aviso llegada tarde creado', r.status === 200 && r.json.notifications.length === 1);

  r = await admin.req('POST', '/api/auth/login', { email: 'admin@ejemplo.es', password: 'admin-prueba-123' });
  check('login admin', r.status === 200 && r.json.user.role === 'admin');
  boot = (await admin.req('GET', '/api/bootstrap')).json;
  check('admin ve notificación sin leer y usuarias sin hash', boot.notifications.some(n => n.sinLeer) && boot.users.length >= 3 && boot.users.every(u => !u._hash && !u.hash));
  check('admin ve cobrado (null pendiente)', boot.bookings.find(b => b.id === 'NL-TEST1').cobrado === null);

  const closureDay = futureOpenDay(16);
  boot.bookings = boot.bookings.map(b => b.id === 'NL-TEST1' ? { ...b, status: 'completada', cobrado: 25, cobradoAt: Date.now() } : b);
  boot.notifications = boot.notifications.map(n => ({ ...n, estado: 'leido', sinLeer: false }));
  boot.closures = [{ id: 'cie-test', start: closureDay, end: closureDay, reason: 'Vacaciones', note: 'Prueba' }];
  boot.services = boot.services.map(s => s.id === 'man-gel' ? { ...s, image: 'https://ejemplo.es/foto.jpg' } : s);
  boot.gallery = [...boot.gallery, { id: 'gal-test', title: 'Trabajo prueba', category: 'Manicura', serviceId: 'man-gel', image: 'https://ejemplo.es/t.jpg', alt: 'Prueba', visible: true, sample: false }];
  r = await admin.req('POST', '/api/sync', boot);
  check('admin completa con cobrado, cierre, imagen y galería', r.status === 200, JSON.stringify(r.json).slice(0, 300));
  check('cobrado guardado 25', r.json.bookings.find(b => b.id === 'NL-TEST1').cobrado === 25);
  check('recordatorios anulados al completar', r.json.reminders.filter(x => x.bookingId === 'NL-TEST1' && (x.estado === 'programado' || x.estado === 'pendiente')).length === 0);

  // Etiqueta editable + concurrencia optimista entre dos sesiones admin.
  const admin2 = client();
  r = await admin2.req('POST', '/api/auth/login', { email: 'admin@ejemplo.es', password: 'admin-prueba-123' });
  check('segunda sesión admin', r.status === 200);
  const bootA = (await admin.req('GET', '/api/bootstrap')).json;
  const bootB = (await admin2.req('GET', '/api/bootstrap')).json;
  bootA.services = bootA.services.map(sv => sv.id === 'man-gel' ? { ...sv, tag: 'mantenimiento' } : sv);
  r = await admin.req('POST', '/api/sync', bootA);
  check('admin guarda etiqueta de servicio', r.status === 200 && r.json.services.find(sv => sv.id === 'man-gel').tag === 'mantenimiento');
  bootB.services = bootB.services.map(sv => sv.id === 'man-gel' ? { ...sv, tag: 'sobrescrita' } : sv);
  r = await admin2.req('POST', '/api/sync', bootB);
  check('guardado admin obsoleto rechazado sin sobrescribir', r.status === 409 && r.json.code === 'sync-conflict', JSON.stringify(r.json));
  boot = (await admin2.req('GET', '/api/bootstrap')).json;
  check('etiqueta conservada tras conflicto', boot.services.find(sv => sv.id === 'man-gel').tag === 'mantenimiento');
  r = await admin2.req('POST', '/api/sync', boot);
  check('tras recargar, admin puede guardar', r.status === 200 && r.json.syncVersion > boot.syncVersion);

  // Política de cambios: con antelación enorme, la clienta no puede cancelar;
  // al volver a 24 h, sí puede cancelar una cita lejana.
  boot = (await admin.req('GET', '/api/bootstrap')).json;
  boot.bookingPolicy = { minNoticeHours: 720, text: 'Política de prueba: cambios con 30 días.' };
  r = await admin.req('POST', '/api/sync', boot);
  check('admin edita política de cambios', r.status === 200 && r.json.bookingPolicy.minNoticeHours === 720);
  boot = (await ana.req('GET', '/api/bootstrap')).json;
  r = await ana.req('POST', '/api/sync', {
    baseSyncVersion: boot.syncVersion,
    bookings: boot.bookings.filter(b => !b.busy).map(b => b.id === 'NL-HELD1' ? { ...b, status: 'cancelada' } : b),
    notifications: boot.notifications, users: [boot.user],
  });
  check('cancelación dentro de plazo rechazada por política', r.status === 409 && r.json.code === 'policy-notice', JSON.stringify(r.json));
  boot = (await admin.req('GET', '/api/bootstrap')).json;
  boot.bookingPolicy = { minNoticeHours: 24, text: 'Puedes reprogramar o cancelar con al menos 24 horas de antelación.' };
  r = await admin.req('POST', '/api/sync', boot);
  check('admin restaura política 24 h', r.status === 200);
  boot = (await ana.req('GET', '/api/bootstrap')).json;
  r = await ana.req('POST', '/api/sync', {
    baseSyncVersion: boot.syncVersion,
    bookings: boot.bookings.filter(b => !b.busy).map(b => b.id === 'NL-HELD1' ? { ...b, status: 'cancelada' } : b),
    notifications: boot.notifications, users: [boot.user],
  });
  check('cancelación con antelación suficiente aceptada', r.status === 200 && r.json.bookings.find(b => b.id === 'NL-HELD1').status === 'cancelada');

  boot = (await ana.req('GET', '/api/bootstrap')).json;
  const inClosure = { ...booking, id: 'NL-TEST3', date: closureDay, time: '12:00', userId: boot.user.id };
  r = await ana.req('POST', '/api/sync', { bookings: [...boot.bookings.filter(b => !b.busy), inClosure], notifications: boot.notifications, users: [boot.user] });
  check('reserva en cierre rechazada 409', r.status === 409, String(r.status));

  boot = (await admin.req('GET', '/api/bootstrap')).json;
  const newUser = { id: 'usr-test', nombre: 'Carmen Prueba', telefono: '600333444', email: 'carmen@ejemplo.es', role: 'client', active: true, created: Date.now(), prefs: { recordatorios: true, channel: 'email' }, consent: { privacidad: true, recordatorios: true, at: Date.now() }, newPassword: 'clave-carmen-1' };
  r = await admin.req('POST', '/api/sync', { ...boot, users: [...boot.users, newUser] });
  check('admin crea usuaria', r.status === 200, JSON.stringify(r.json).slice(0, 200));
  const carmen = client();
  r = await carmen.req('POST', '/api/auth/login', { email: 'carmen@ejemplo.es', password: 'clave-carmen-1' });
  check('usuaria creada puede iniciar sesión', r.status === 200);
  boot = (await admin.req('GET', '/api/bootstrap')).json;
  r = await admin.req('POST', '/api/sync', { ...boot, users: boot.users.filter(u => u.email !== 'admin@ejemplo.es') });
  check('no puede borrarse el último admin', r.status >= 400, String(r.status));

  r = await anon.req('POST', '/api/auth/forgot', { email: 'nadie@ejemplo.es' });
  check('forgot genérico 200', r.status === 200);
  r = await carmen.req('POST', '/api/auth/password', { current: 'clave-carmen-1', new: 'clave-carmen-2' });
  check('cambio de contraseña', r.status === 200, JSON.stringify(r.json));
  r = await carmen.req('DELETE', '/api/auth/account', { password: 'clave-carmen-2' });
  check('borrado de cuenta', r.status === 200, JSON.stringify(r.json));

  for (const [url, needle] of [['/', 'Natalia'], ['/manifest.webmanifest', 'standalone'], ['/sw.js', 'api'], ['/app.js', 'NL_MODE'], ['/styles.css', 'band-app']]) {
    const res = await fetch(base + url);
    const text = await res.text();
    check(`estático ${url}`, res.status === 200 && text.includes(needle));
    if (url === '/') check('CSP presente', (res.headers.get('content-security-policy') || '').includes("default-src 'self'"));
  }
  const icon = await fetch(base + '/icon-192.png');
  const buf = Buffer.from(await icon.arrayBuffer());
  check('icono PNG servido desde .b64', icon.status === 200 && buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])));
  const trav = await fetch(base + '/../server.js');
  check('traversal no sirve server.js', !(await trav.text()).includes('node:sqlite'));
} catch (e) {
  failed++; console.log('ERROR', e, serverLog.slice(-2000));
} finally {
  server.kill('SIGTERM');
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`\nsmoke: ${passed} ok, ${failed} fallos`);
process.exit(failed ? 1 : 0);
