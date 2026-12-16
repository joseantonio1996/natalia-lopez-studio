/* Pruebas específicas de las mejoras prioritarias:
   expiración de retención, capacidad de correo configurada y
   bloqueo de Agenda ante un hueco retenido. */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tmp = mkdtempSync(path.join(tmpdir(), 'nl-prioridades-'));
const port = 3600 + Math.floor(Math.random() * 400);
const base = `http://127.0.0.1:${port}`;
let passed = 0, failed = 0;
const check = (name, cond, extra = '') => {
  if (cond) { passed++; console.log('  ok', name); }
  else { failed++; console.log('  FALLO', name, extra); }
};
const env = {
  ...process.env, PORT: String(port), HOST: '127.0.0.1',
  DATABASE_PATH: path.join(tmp, 'app.db'),
  SESSION_SECRET: 'secreto-de-prueba-prioridades-0123456789',
  ADMIN_NAME: 'Administración', ADMIN_EMAIL: 'admin@ejemplo.es',
  ADMIN_PASSWORD: 'admin-prueba-123', TZ: 'Europe/Madrid',
  HOLD_TTL_MS: '1200',
  SMTP_HOST: '127.0.0.1', SMTP_PORT: '2525', SMTP_FROM: 'Natalia López Studio <hola@ejemplo.es>',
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
      return { status: res.status, json, text };
    },
  };
}
function futureOpenDay(daysAhead) {
  const d = new Date(); d.setDate(d.getDate() + daysAhead);
  while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

try {
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(base + '/api/health'); if (r.ok) break; } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  const anon = client(), admin = client();
  let r = await anon.req('GET', '/api/bootstrap');
  check('capacidad correo true con SMTP configurado', r.json.reminderEmailConfigured === true);

  const day = futureOpenDay(8);
  r = await anon.req('POST', '/api/holds', { serviceId: 'man-sin', extraIds: [], date: day, time: '11:00' });
  check('retención corta creada para expiración', r.status === 201 && !!r.json.holdToken, JSON.stringify(r.json));
  r = await anon.req('POST', '/api/holds', { serviceId: 'man-sin', extraIds: [], date: day, time: '11:00' });
  check('antes de expirar sigue bloqueando', r.status === 409 && r.json.code === 'slot-held');

  // La Agenda admin tampoco puede asignar sobre el hueco retenido.
  r = await admin.req('POST', '/api/auth/login', { email: 'admin@ejemplo.es', password: 'admin-prueba-123' });
  check('login admin prioridades', r.status === 200);
  let boot = (await admin.req('GET', '/api/bootstrap')).json;
  check('admin ve retención anonimizada', boot.holds.length === 1 && boot.holds[0].hold === true);
  boot.bookings = [...boot.bookings, {
    id: 'NL-ADMIN-HOLD', serviceId: 'man-sin', serviceName: 'Manicura rusa sin esmaltado',
    extraIds: [], extraNames: [], date: day, time: '11:00', duration: 35, total: 13.5,
    desde: false, nombre: 'Clienta Agenda', telefono: '600999888', email: 'agenda@ejemplo.es',
    userId: null, origen: 'admin', status: 'confirmada', created: new Date().toISOString(), calSeq: 0,
    cobrado: null, cobradoAt: null, notes: '',
  }];
  r = await admin.req('POST', '/api/sync', boot);
  check('admin no asigna sobre hueco retenido', r.status === 409 && r.json.code === 'slot-held', JSON.stringify(r.json));

  await new Promise(res => setTimeout(res, 1500));
  r = await anon.req('GET', '/api/bootstrap');
  check('retención expirada desaparece de bootstrap', r.json.holds.length === 0);
  r = await anon.req('POST', '/api/holds', { serviceId: 'man-sin', extraIds: [], date: day, time: '11:00' });
  check('tras expirar el hueco puede retenerse de nuevo', r.status === 201 && !!r.json.holdToken);
} catch (e) {
  failed++; console.log('ERROR', e, serverLog.slice(-2000));
} finally {
  server.kill('SIGTERM');
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`\nprioridades: ${passed} ok, ${failed} fallos`);
process.exit(failed ? 1 : 0);
