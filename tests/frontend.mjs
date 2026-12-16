/* Comprobaciones estáticas del frontend/PWA y de higiene del repositorio. */
import { readFileSync, readdirSync, statSync, existsSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let passed = 0, failed = 0;
const check = (name, cond, extra = '') => {
  if (cond) { passed++; console.log('  ok', name); }
  else { failed++; console.log('  FALLO', name, extra); }
};
const read = p => readFileSync(path.join(root, p), 'utf8');
const app = read('public/app.js'), index = read('public/index.html'),
  css = read('public/styles.css'), sw = read('public/sw.js');
const manifest = JSON.parse(read('public/manifest.webmanifest'));

check('sin PIN de administración en cliente', !/ADMIN_PIN|pinInput/.test(app + index));
check('detección modo real/demo por api/bootstrap', app.includes('api/bootstrap') && app.includes('NL_MODE'));
check('banda demo honesta', (app + index).includes('los datos se guardan solo en este navegador'));
check('sección instalar oculta en PC', /renderInstallSection\(\)\{\s*(\/\*[^*]*\*\/\s*)?if\(isDesktopBrowser\(\)\) return '';/.test(app));
check('invitación instalación Android prompt + iOS guía', app.includes('beforeinstallprompt') && app.includes('Añadir a pantalla de inicio'));
check('pestaña Usuarias en backoffice', app.includes("'usuarias'") || app.includes('"usuarias"') || app.includes('Usuarias'));
check('pestañas backoffice completas', ['Resumen','Agenda','Estadísticas','Notificaciones','Recordatorios','Servicios','Galería','Complementos','Horario']
  .every(t => app.includes(t)));
check('estadísticas con importe cobrado', app.includes('cobrado') && app.includes('Estadísticas'));
check('reserva antes del registro con selección conservada', app.includes('pending.booking') && app.includes('Identifícate para confirmar') && !/function openBooking[\s\S]{0,300}openAuth\('registro'/.test(app));
check('retención temporal de hueco en frontend', app.includes('api/holds') && app.includes('Hueco retenido para ti') && app.includes('api/holds/release'));
check('concurrencia optimista con recarga', app.includes('baseSyncVersion') && app.includes('sync-conflict') && app.includes('Recargar datos y revisar') && app.includes('Última sincronización'));
check('política de cambios visible y configurable', app.includes('bookingPolicy') && app.includes('Política de cambios') && app.includes('booking-policy-hours'));
check('canal recordatorios según capacidad servidor', app.includes('reminderEmailConfigured') && app.includes('aún no tiene activo el envío por correo'));
check('etiqueta de servicio editable y visible', app.includes('service-tag') && app.includes('svc-tag') && app.includes('s.tag'));
check('sin prometer correo verificado', !/correo verificado|cuenta verificada/i.test(app));
check('añadir a calendario Google/Outlook/ics', app.includes('googleCalUrl') && app.includes('outlookCalUrl') && app.includes('icsContent'));
check('manifest standalone con iconos y shortcuts', manifest.display === 'standalone'
  && manifest.icons.some(i => i.sizes === '192x192') && manifest.icons.some(i => i.sizes === '512x512')
  && manifest.icons.some(i => i.purpose === 'maskable') && Array.isArray(manifest.shortcuts));
check('index enlaza manifest y apple-touch-icon relativos', index.includes('href="manifest.webmanifest"') && index.includes('apple-touch-icon.png'));
check('SW no cachea API ni POST', sw.includes("'/api/'") && sw.includes("req.method !== 'GET'"));
check('CSS con tramas y hoja móvil', css.length > 50000);

// Materializador de iconos en copia temporal
const tmp = mkdtempSync(path.join(tmpdir(), 'nl-assets-'));
try {
  cpSync(path.join(root, 'public'), path.join(tmp, 'public'), { recursive: true });
  cpSync(path.join(root, 'scripts'), path.join(tmp, 'scripts'), { recursive: true });
  execFileSync(process.execPath, ['scripts/materialize-assets.mjs'], { cwd: tmp, stdio: 'pipe' });
  for (const f of ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']) {
    const buf = readFileSync(path.join(tmp, 'public', f));
    check(`materializa ${f}`, buf.subarray(0, 4).equals(Buffer.from([0x89,0x50,0x4e,0x47])));
  }
} finally { rmSync(tmp, { recursive: true, force: true }); }

// Higiene repo: todo UTF-8, sin .env ni BD ni binarios
const skip = new Set(['.git', 'node_modules', 'data', '_site']);
let binary = [], secrets = [];
(function walk(dir, rel = '') {
  for (const name of readdirSync(dir)) {
    if (skip.has(name)) continue;
    const full = path.join(dir, name), r = rel ? rel + '/' + name : name;
    if (statSync(full).isDirectory()) walk(full, r);
    else {
      const buf = readFileSync(full);
      try { new TextDecoder('utf-8', { fatal: true }).decode(buf); }
      catch { binary.push(r); }
      if (name === '.env' || /\.db(-wal|-shm)?$/.test(name)) secrets.push(r);
    }
  }
})(root);
check('repo 100% texto UTF-8 (snapshot GitHub sin binarios)', binary.length === 0, binary.join(','));
check('sin .env ni bases de datos en el repo', secrets.length === 0, secrets.join(','));
check('workflow Pages presente', existsSync(path.join(root, '.github/workflows/pages.yml')));
check('.env.example sin secretos reales', !/sk-|ghp_|AKIA/.test(read('.env.example')));

console.log(`\nfrontend: ${passed} ok, ${failed} fallos`);
process.exit(failed ? 1 : 0);
