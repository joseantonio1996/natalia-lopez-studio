# Natalia López Studio — web de reservas + backend + app instalable

Web pública de **Natalia López Studio** con carta de tratamientos, reserva de
citas en tres pasos, área de clienta y backoffice completo, instalable en el
móvil (Android e iPhone) directamente desde la propia web, sin tiendas.

El mismo frontend funciona en dos modos, detectados automáticamente al abrir:

| Modo | Dónde | Datos |
| --- | --- | --- |
| **Real** | Servido por el backend Node en tu dominio | SQLite en el servidor: reservas compartidas entre dispositivos, cuentas, backoffice con sesión de administración verificada en servidor, recordatorios por correo si configuras SMTP. |
| **Demostración** | GitHub Pages (o cualquier alojamiento estático) | Solo en el navegador de cada visitante (`localStorage`), con una banda superior que lo indica. **No son reservas reales compartidas**: GitHub Pages no ejecuta Node ni SQLite. Sirve para enseñar la web y la instalación, no para gestionar citas de verdad. |

## Qué incluye

- **Frontend comercial**: logo «NATALIA LÓPEZ / studio» integrado en cabecera,
  portada y pie (blanco sobre oscuro), tramas sutiles de fondo, carrusel
  «Trabajos realizados» gestionable, carta real (12 tratamientos + 12
  complementos) con filtros e imagen por servicio, reserva en tres pasos sin
  saltos, hoja inferior móvil para reservar/identificarse/reprogramar/avisar
  de llegada tarde y modal centrado en escritorio.
- **App instalable (PWA)**: manifest, iconos 192/512/maskable/Apple, service
  worker prudente (solo carcasa; nunca cachea la API ni datos privados),
  sección «Lleva Natalia López Studio en tu móvil» **solo en móvil/tablet**
  (oculta en navegadores de PC), invitación de instalación en el momento
  adecuado (tras reservar o en Mis citas), ventana nativa en Android cuando el
  navegador la ofrece y guía de tres toques en iPhone (Apple no permite
  automatizarla). Sin Google Play ni App Store.
- **Cuentas**: registro obligatorio para reservar (nombre, teléfono, correo y
  contraseña), inicio/cierre de sesión, perfil, cambio y recuperación de
  contraseña (enlace por correo si hay SMTP), borrado de cuenta. Cada clienta
  solo ve sus citas; el importe cobrado nunca se le muestra.
- **Reservas**: disponibilidad calculada en servidor (horario editable,
  duración con complementos, cierres por vacaciones/festivos de un día o un
  rango), sin solapes, reprogramar/cancelar/eliminar, asignación manual desde
  la Agenda, añadir a Google Calendar / Outlook / `.ics`.
- **Recordatorios**: se programan internamente 24 h, 12 h y 1 h antes; a la
  clienta solo se le pide permiso («Quiero recibir recordatorios de mis
  citas»), sin indicarle la frecuencia. Bandeja persistente con estados
  honestos: `programado`, `pendiente` (sin SMTP), `enviado`, `error`,
  `sin-proveedor` (teléfono sin proveedor SMS/WhatsApp contratado),
  `cancelado`. Envío real por **SMTP** configurable por variables de entorno.
- **«Voy a llegar tarde»**: aviso desde Mis citas que llega como notificación
  persistente al backoffice, con distintivo de sin leer, acciones
  (leída/resuelta/llamar/escribir/ver en Agenda) y resaltado de la cita.
- **Backoffice por pestañas** (solo visible con sesión de administración):
  Resumen, Agenda (día/semana/lista, huecos libres y asignación),
  Estadísticas, Notificaciones, Recordatorios, Servicios, Galería, Usuarias,
  Complementos y Horario/cierres. CRUD de servicios/complementos con imagen
  subida (se guarda en el servidor) o enlazada por URL; galería con orden,
  visibilidad y enlace a servicio; usuarias con roles y protección del último
  administrador.
- **Estadísticas**: importe cobrado por reserva asignable solo por
  administración (al completar, editable; `0,00 €` = cortesía; sin asignar =
  pendiente, no suma), volumen de reservas, ventas, conversión, ingresos,
  ticket medio, periodos con comparación, gráficas de evolución, embudo,
  tratamientos y patrones día/hora, con tabla accesible. No se inventan
  ventas: una reserva es venta solo si está completada y tiene importe.
- **Seguridad**: contraseñas con scrypt y sal, sesiones con cookie `httpOnly`
  `SameSite=Lax`, autorización comprobada en servidor en cada sincronización
  (la clienta no puede tocar el catálogo, ni citas ajenas, ni el importe
  cobrado; el servidor recalcula duración y total), límite de intentos,
  validación y escape, CSP y cabeceras de seguridad, secretos solo en `.env`.
  Ya no existe el PIN de demostración como autenticación.

Sin dependencias externas ni paso de build: **Node.js ≥ 22.5** (recomendado 24)
y SQLite integrado (`node:sqlite`).

## Probar en local (modo real)

```bash
cp .env.example .env   # edita .env: ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET
node --env-file=.env server.js
```

Abre <http://localhost:3000>. La base de datos se crea en `data/app.db`, se
carga la tarifa real y se crea la cuenta de administración del `.env` en el
primer arranque. Entra con esa cuenta para ver el backoffice.

Pruebas automatizadas (base de datos temporal, no tocan tus datos):

```bash
npm test
```

## Publicar gratis en GitHub Pages (solo demostración web)

El repositorio incluye `.github/workflows/pages.yml`, que en cada push a
`main` materializa los iconos PWA y publica `public/` en GitHub Pages.

1. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub
   Actions**.
2. Haz push a `main` y espera a que el workflow termine.
3. La web quedará en `https://<usuario>.github.io/<repositorio>/`.

Recuerda: en Pages la web funciona en **modo demostración** (banda superior
visible, datos solo en cada navegador). Es perfecto para enseñarla y para
probar la instalación en el móvil, pero las reservas reales y el backoffice
compartido necesitan el backend en un servidor (siguiente sección).

## Publicar el sistema real en tu dominio

Necesitas un servidor/VPS con Docker y un dominio cuyo DNS (registro A/AAAA)
apunte a él, con los puertos 80 y 443 abiertos.

```bash
cp .env.example .env   # cambia TODOS los valores
docker compose up -d --build
```

Caddy obtiene y renueva el certificado HTTPS automáticamente y solo expone
80/443; la app Node y SQLite quedan dentro, con los datos en el volumen
`app_data`.

### Variables de entorno (`.env`)

| Variable | Para qué |
| --- | --- |
| `DOMAIN` | Dominio público sin `https://` (para Caddy). |
| `PUBLIC_URL` | URL completa con `https://`, para enlaces de correo y cookie segura. |
| `SESSION_SECRET` | Secreto largo aleatorio (`openssl rand -hex 32`). |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Administración inicial (solo se crea si no existe ninguna; contraseña ≥ 10 caracteres). Tras el primer arranque puedes borrar `ADMIN_PASSWORD` del `.env`. |
| `TZ` | Zona horaria del estudio (`Europe/Madrid`). |
| `COOKIE_SECURE` / `TRUST_PROXY` | `true` en producción tras Caddy. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` / `SMTP_SECURE` | Correo saliente para recordatorios y recuperación de contraseña. Vacío = no se envía nada y los recordatorios quedan `pendiente`. `SMTP_SECURE=true` es TLS implícito (465); `false` usa STARTTLS si el servidor lo ofrece (587). |

SMS, WhatsApp y notificaciones push **no** están contratados ni integrados:
los recordatorios por teléfono se registran como `sin-proveedor`. Activarlos
exige contratar un proveedor y añadir su integración en `server.js`.

### Copias de seguridad y restauración

La base de datos vive en el volumen `app_data` (`/data/app.db`). Copia en
caliente recomendada:

```bash
docker compose exec app node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync('/data/app.db');db.exec(\"VACUUM INTO '/data/copia.db'\");"
docker compose cp app:/data/copia.db ./copia-$(date +%F).db
```

Para restaurar: detén la app (`docker compose stop app`), copia el archivo
sobre `/data/app.db` en el volumen y vuelve a arrancar. Guarda las copias
fuera del servidor y prueba una restauración antes de necesitarla. El `.env`
también debe respaldarse de forma segura (nunca en el repositorio).

### Actualizar

```bash
git pull
docker compose up -d --build
```

La semilla de la tarifa solo se carga si el catálogo está vacío: actualizar no
duplica ni borra datos.

## Estructura

```
server.js                  Backend Node sin dependencias (API + estáticos + SMTP)
public/
  index.html               Carcasa (referencias relativas: vale en subruta)
  styles.css               Estilos de la demo aprobada
  app.js                   Frontend completo, modo real/demo
  manifest.webmanifest     PWA instalable
  sw.js                    Service worker (solo carcasa, nunca API)
  assets/*.png.b64         Iconos PWA en base64 (repo 100% texto, sin binarios)
scripts/materialize-assets.mjs  Decodifica los iconos a PNG (Pages/local)
tests/                     Pruebas de frontend y de integración HTTP/API
docs/textos-legales-plantillas.md  Plantillas legales a revisar
.github/workflows/pages.yml     Publicación de la demo en GitHub Pages
Dockerfile · docker-compose.yml · Caddyfile · .env.example
```

El servidor sirve los iconos decodificando los `.b64` si el PNG no existe, así
que Docker y el arranque local funcionan sin materializar nada; el workflow de
Pages sí los materializa porque Pages solo sirve archivos estáticos.

## Antes de aceptar clientas reales

- Completa y revisa los textos legales de `docs/` (responsable, privacidad,
  condiciones de reserva/cancelación, cookies) con un profesional; son
  plantillas con huecos, sin datos inventados del estudio.
- Configura SMTP real y prueba un recordatorio y una recuperación de
  contraseña de principio a fin.
- Sustituye las diapositivas de muestra del carrusel por fotos reales desde
  Galería (las de muestra están marcadas como tales).
- Haz una copia de seguridad y verifica la restauración.
- Prueba la instalación PWA en un Android y un iPhone reales sobre el dominio
  con HTTPS.

## Limitaciones conocidas

- Una sola agenda del estudio (no varias profesionales en paralelo).
- Sin pagos en línea; el importe cobrado se registra a mano en Estadísticas.
- Sin verificación de correo al registrarse.
- La sincronización frontend↔servidor es por colecciones validadas en
  servidor (modelo de estado de la web); el servidor rechaza solapes, cierres
  y cambios no autorizados, pero dos administradoras editando a la vez se
  pisan el último guardado.
