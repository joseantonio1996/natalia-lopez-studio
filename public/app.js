'use strict';
/* ---------- Datos por defecto: tarifa real del estudio ---------- */
var CATEGORIES = ['Manicura','Pedicura','Nail Art','Extras','Pestañas','Tratamientos corporales','Labios','Cejas'];
var DEFAULT_SERVICES = [
  {id:'man-gel', name:'Manicura rusa con gel', category:'Manicura', price:23.5, desde:true, duration:90, active:true,
   desc:'Retirada del producto anterior, corte o limado de la uña, limpieza profunda de la cutícula, estructura en gel, esmaltado de un solo color y acabado con hidratación.'},
  {id:'man-sin', name:'Manicura rusa sin esmaltado', category:'Manicura', price:13.5, desde:false, duration:35, active:true,
   desc:'Retirada del esmaltado, corte o limado de la uña natural, limpieza profunda de cutícula y acabado con hidratación.'},
  {id:'ped-sin', name:'Pedicura estética sin esmaltado', category:'Pedicura', price:13.5, desde:false, duration:30, active:true,
   desc:'Limpieza en profundidad de las cutículas y acabado con hidratación.'},
  {id:'ped-basica', name:'Pedicura estética básica', category:'Pedicura', price:23.5, desde:true, duration:70, active:true,
   desc:'Limpieza en profundidad de las cutículas y esmaltado.'},
  {id:'ped-completa', name:'Pedicura estética completa', category:'Pedicura', price:35, desde:true, duration:90, active:true,
   desc:'Limpieza en profundidad de las cutículas, talones, esmaltado y acabado Jelly Spa.'},
  {id:'pest-lifting', name:'Lifting de pestañas coreano', category:'Pestañas', price:40, desde:false, duration:60, active:true,
   desc:'Lifting coreano para realzar la mirada con un acabado natural.'},
  {id:'corp-preso', name:'Presoterapia', category:'Tratamientos corporales', price:15, desde:false, duration:30, active:true,
   desc:'Tratamiento corporal de presoterapia. Consultar bonos disponibles en el estudio.'},
  {id:'corp-roll', name:'Rollaction', category:'Tratamientos corporales', price:35, desde:false, duration:40, active:true,
   desc:'Tratamiento corporal Rollaction. Consultar bonos disponibles en el estudio.'},
  {id:'lab-hydra', name:'Hydralips', category:'Labios', price:40, desde:false, duration:30, active:true,
   desc:'Tratamiento de hidratación profunda para unos labios cuidados y jugosos.'},
  {id:'lab-gloss', name:'Glossyps', category:'Labios', price:120, desde:false, duration:60, active:true,
   desc:'Tratamiento labial Glossyps de acabado gloss y efecto voluminoso.'},
  {id:'cej-diseno', name:'Diseño + depilación de cejas', category:'Cejas', price:10, desde:false, duration:15, active:true,
   desc:'Diseño personalizado de la forma de la ceja y depilación.'},
  {id:'cej-tinte', name:'Diseño + depilación + tinte', category:'Cejas', price:15, desde:false, duration:30, active:true,
   desc:'Diseño personalizado, depilación y tinte para unas cejas definidas.'}
];
var DEFAULT_EXTRAS = [
  {id:'na-francesa', name:'Francesa', group:'Nail Art', price:2, duration:10},
  {id:'na-baby', name:'Baby boomer', group:'Nail Art', price:2, duration:10},
  {id:'na-gato', name:'Ojo de gato', group:'Nail Art', price:2, duration:10},
  {id:'na-perlado', name:'Perlado', group:'Nail Art', price:2, duration:10},
  {id:'na-sencilla', name:'Decoración sencilla (1 o 2 dedos)', group:'Nail Art', price:2, duration:10},
  {id:'na-media', name:'Decoración media (4 o 6 dedos)', group:'Nail Art', price:4, duration:15},
  {id:'na-elaborada', name:'Decoración elaborada (manos completas)', group:'Nail Art', price:5, duration:30},
  {id:'na-piedritas', name:'Piedritas', group:'Nail Art', price:1.5, duration:6},
  {id:'na-rota', name:'Arreglo de uña rota', group:'Nail Art', price:1.5, duration:5},
  {id:'na-stamping', name:'Stamping', group:'Nail Art', price:2, duration:10},
  {id:'ex-retirada', name:'Retirada de esmalte (de nuestro centro)', group:'Extras', price:4, duration:15},
  {id:'ex-retirada-otro', name:'Retirada de esmalte de otro centro', group:'Extras', price:8, duration:15}
];
var DEFAULT_AVAIL = {open:'10:00', close:'20:00', slot:45, days:[1,2,3,4,5,6]};
var DEFAULT_BOOKING_POLICY = {
  minNoticeHours:24,
  text:'Puedes reprogramar o cancelar tu cita desde «Mis citas» con al menos 24 horas de antelación. Si necesitas un cambio con menos tiempo, contacta con el estudio y lo revisamos contigo.'
};
/* Carrusel de trabajos realizados. Sin fotos reales cargadas todavía, se
   siembra con paneles abstractos de muestra en la paleta de la marca:
   nunca se presentan como trabajos reales y se sustituyen por fotos
   desde la pestaña Galería del backoffice. */
var DEFAULT_GALLERY_SETTINGS = {title:'Trabajos realizados', autoplay:true, interval:5};
var DEFAULT_GALLERY = [
  {id:'gal-muestra-manicura', title:'Manicura rusa con gel', category:'Manicura', serviceId:'man-gel',
   image:'', alt:'Panel de muestra de manicura, pendiente de sustituir por una foto real del estudio',
   visible:true, sample:true},
  {id:'gal-muestra-pedicura', title:'Pedicura estética completa', category:'Pedicura', serviceId:'ped-completa',
   image:'', alt:'Panel de muestra de pedicura, pendiente de sustituir por una foto real del estudio',
   visible:true, sample:true},
  {id:'gal-muestra-pestanas', title:'Lifting de pestañas coreano', category:'Pestañas', serviceId:'pest-lifting',
   image:'', alt:'Panel de muestra de pestañas, pendiente de sustituir por una foto real del estudio',
   visible:true, sample:true},
  {id:'gal-muestra-cejas', title:'Diseño y tinte de cejas', category:'Cejas', serviceId:'cej-tinte',
   image:'', alt:'Panel de muestra de cejas, pendiente de sustituir por una foto real del estudio',
   visible:true, sample:true}
];
/* Retrasos estimados del aviso «Voy a llegar tarde» (antes del estado:
   la normalización de notificaciones guardadas lo usa al cargar) */
var LATE_DELAYS=[5,10,15,20,30];
/* ---------- Modo real / modo demo (un solo frontend) ----------
   Al arrancar se pide 'api/bootstrap' (relativo, funciona en subruta):
   - Si responde {mode:'real', ...}: los datos viven en el servidor, la
     sesión es la cookie del backend y NADA sensible se guarda en
     localStorage (solo preferencias de instalación de la PWA).
   - Si falla o da 404 (GitHub Pages): modo demo, comportamiento
     localStorage de la demo aprobada y banda superior de aviso.
   NL_MODE es null hasta que el arranque lo decide; la interfaz no se
   pinta ni acepta acciones antes de saberlo. */
var NL_MODE=null;        /* 'real' | 'demo' | null (arrancando) */
var demoUnlocked=false;  /* backoffice de demostración abierto (solo demo) */
function isReal(){ return NL_MODE==='real'; }
/* El backoffice solo se abre con sesión de administración (real) o con
   la entrada explícita de demostración (demo, sin falsa seguridad). */
function refreshUnlocked(){
  var u=currentUser();
  state.unlocked=isReal() ? !!(u&&u.role==='admin')
    : (NL_MODE==='demo'&&demoUnlocked);
  return state.unlocked;
}

/* ---------- Persistencia tolerante a fallos ----------
   En modo real, store solo deja pasar las claves de preferencias de
   instalación; el resto devuelve el fallback al leer y no persiste al
   escribir (devuelve true para no romper los flujos que comprueban
   cuota: el guardado real va por api/sync desde saveAll). */
var STORE_PREF_KEYS={installOfferShownAt:true,installOfferDismissedAt:true};
var store = {
  get:function(k, fallback){
    if(isReal()&&!STORE_PREF_KEYS[k]) return fallback;
    try{ var v = localStorage.getItem('nl_'+k); return v ? JSON.parse(v) : fallback; }
    catch(e){ return fallback; }
  },
  set:function(k, v){
    if(isReal()&&!STORE_PREF_KEYS[k]) return true;
    try{ localStorage.setItem('nl_'+k, JSON.stringify(v)); return true; }catch(e){ return false; }
  }
};
/* Al entrar en modo real se borran las colecciones sensibles que una
   visita demo anterior hubiera dejado en este navegador. */
/* Fecha del servidor (ISO) o de la demo (ms) -> milisegundos o null */
function tsOf(v){
  if(typeof v==='number'&&isFinite(v)) return v;
  if(typeof v==='string'){ var t=Date.parse(v); return isNaN(t)?null:t; }
  return null;
}
function purgeSensitiveLocal(){
  try{
    var drop=[];
    for(var i=0;i<localStorage.length;i++){
      var k=localStorage.key(i);
      if(k&&k.indexOf('nl_')===0&&!STORE_PREF_KEYS[k.slice(3)]) drop.push(k);
    }
    drop.forEach(function(k){ localStorage.removeItem(k); });
  }catch(e){}
}
/* Migración segura: servicios guardados antes de existir la imagen enlazada */
function normalizeServices(list){
  if(!Array.isArray(list)) return JSON.parse(JSON.stringify(DEFAULT_SERVICES));
  return list.map(function(s){
    if(!s||typeof s!=='object') return s;
    if(typeof s.image!=='string') s.image='';
    s.tag=typeof s.tag==='string'?s.tag.trim().slice(0,48):'';
    return s;
  }).filter(Boolean);
}
function normalizeBookingPolicy(v){
  var out=JSON.parse(JSON.stringify(DEFAULT_BOOKING_POLICY));
  if(v&&typeof v==='object'){
    var h=Math.round(+v.minNoticeHours);
    if(isFinite(h)) out.minNoticeHours=Math.min(720,Math.max(0,h));
    if(typeof v.text==='string'&&v.text.trim()) out.text=v.text.trim().slice(0,1000);
  }
  return out;
}
function normalizeHolds(list){
  if(!Array.isArray(list)) return [];
  var now=Date.now();
  return list.filter(function(h){
    return h&&h.date&&h.time&&(!h.expiresAt||tsOf(h.expiresAt)>now);
  }).map(function(h){
    return {id:String(h.id||''),date:h.date,time:h.time,duration:+h.duration||45,
      status:'confirmada',busy:true,hold:true,expiresAt:tsOf(h.expiresAt)};
  });
}
function normalizeClosures(list){
  if(!Array.isArray(list)) return [];
  return list.filter(function(c){
    return c&&/^\d{4}-\d{2}-\d{2}$/.test(c.start||'')&&/^\d{4}-\d{2}-\d{2}$/.test(c.end||'')&&c.end>=c.start;
  }).map(function(c){
    return {id:c.id||uid('cie').toLowerCase(),start:c.start,end:c.end,
      reason:['Vacaciones','Festivo','Otro'].indexOf(c.reason)!==-1?c.reason:'Otro',
      note:String(c.note||'')};
  }).sort(function(a,b){return a.start.localeCompare(b.start);});
}
/* Migración segura del carrusel: datos guardados antes de existir la
   galería (o con campos incompletos) se normalizan sin perder diapositivas */
function normalizeGallery(list){
  if(!Array.isArray(list)) return JSON.parse(JSON.stringify(DEFAULT_GALLERY));
  var seen={};
  return list.filter(function(g){ return g&&typeof g==='object'; }).map(function(g){
    var id=typeof g.id==='string'&&g.id?g.id:uid('gal').toLowerCase();
    if(seen[id]) id=uid('gal').toLowerCase();
    seen[id]=true;
    var image=typeof g.image==='string'?g.image:'';
    return {
      id:id,
      title:String(g.title||'Trabajo del estudio'),
      category:CATEGORIES.indexOf(g.category)!==-1?g.category:'Manicura',
      serviceId:typeof g.serviceId==='string'?g.serviceId:'',
      image:image,
      alt:String(g.alt||g.title||'Trabajo realizado en Natalia López Studio'),
      visible:g.visible!==false,
      sample:!!g.sample||!image
    };
  });
}
function normalizeGallerySettings(s){
  var out=JSON.parse(JSON.stringify(DEFAULT_GALLERY_SETTINGS));
  if(s&&typeof s==='object'){
    if(typeof s.title==='string'&&s.title.trim()) out.title=s.title.trim();
    if(typeof s.autoplay==='boolean') out.autoplay=s.autoplay;
    if([3,5,7,10].indexOf(+s.interval)!==-1) out.interval=+s.interval;
  }
  return out;
}
/* Importe cobrado por cita (solo administración, nunca visible para la
   clienta): cobrado=null significa «pendiente de asignar» y no suma como
   ingreso; cobrado=0 es una cortesía registrada. Una reserva solo es
   venta si está completada y tiene importe asignado. Las citas antiguas
   sin el campo quedan pendientes: no se inventan ventas. */
function normalizeBookings(list){
  if(!Array.isArray(list)) return [];
  return list.filter(function(b){ return b&&typeof b==='object'; }).map(function(b){
    if(typeof b.cobrado!=='number'||!isFinite(b.cobrado)||b.cobrado<0) b.cobrado=null;
    else b.cobrado=Math.round(b.cobrado*100)/100;
    b.cobradoAt=tsOf(b.cobradoAt);
    return b;
  });
}
function hasCobro(b){ return !!b&&typeof b.cobrado==='number'&&isFinite(b.cobrado)&&b.cobrado>=0; }
function isVenta(b){ return !!b&&b.status==='completada'&&hasCobro(b); }
function isPendienteCobro(b){ return !!b&&b.status==='completada'&&!hasCobro(b); }
function pendientesCobro(){ return state.bookings.filter(isPendienteCobro); }
function fmtMoney(n){
  return new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',
    minimumFractionDigits:2,maximumFractionDigits:2}).format(+n||0);
}
function moneyInputValue(n){ return (Math.round((+n||0)*100)/100).toFixed(2).replace('.',','); }
/* Acepta «25», «25,50», «25.50» y «1.234,56»; vacío = sin asignar (null);
   cualquier otra cosa o un negativo devuelve NaN para avisar. */
function parseMoneyInput(v){
  if(v==null) return null;
  var s=String(v).trim().replace(/€/g,'').replace(/\s+/g,'');
  if(!s) return null;
  if(s.indexOf(',')!==-1&&s.indexOf('.')!==-1) s=s.replace(/\./g,'').replace(',','.');
  else s=s.replace(',','.');
  if(!/^\d+(\.\d{1,2})?$/.test(s)) return NaN;
  var n=parseFloat(s);
  if(!(n>=0)||n>100000) return NaN;
  return Math.round(n*100)/100;
}
function setCobro(b,amount){
  b.cobrado=amount;
  b.cobradoAt=amount==null?null:Date.now();
}
function cobroDiffText(b){
  if(!hasCobro(b)) return '';
  var d=Math.round((b.cobrado-(+b.total||0))*100)/100;
  if(d===0) return 'igual que el previsto';
  return (d>0?'+':'−')+fmtMoney(Math.abs(d))+' frente al previsto';
}

var state = {
  view:'home',
  users: normalizeUsers(store.get('users', [])),
  reminders: normalizeReminders(store.get('reminders', [])),
  sessionUserId: (store.get('session', null)||{}).userId || null,
  services: normalizeServices(store.get('services', null)),
  extras: store.get('extras', null) || JSON.parse(JSON.stringify(DEFAULT_EXTRAS)),
  avail: store.get('avail', null) || JSON.parse(JSON.stringify(DEFAULT_AVAIL)),
  closures: normalizeClosures(store.get('closures', [])),
  bookingPolicy: normalizeBookingPolicy(store.get('bookingPolicy', null)),
  holds: [],
  reminderEmailConfigured:false,
  syncVersion:null,
  lastSyncAt:null,
  syncConflict:'',
  gallery: normalizeGallery(store.get('gallery', null)),
  gallerySettings: normalizeGallerySettings(store.get('gallerySettings', null)),
  galleryIndex:0,
  galleryDeleteId:null,
  galleryPendingImage:null,
  galleryImageError:null,
  newGalleryImage:'',
  newGalleryImageError:'',
  newGalleryDraft:{title:'',category:'Manicura',serviceId:'',alt:'',url:'',visible:true},
  bookings: normalizeBookings(store.get('bookings', [])),
  notifications: normalizeNotifications(store.get('notifications', [])),
  notifEstado:'todas',
  highlightBookingId:null,
  lateWithdrawTarget:null,
  filter:'Todas',
  unlocked:false,
  accountDeleteConfirm:false,
  userQuery:'',
  userEditingId:null,
  userDeleteId:null,
  cancelTarget:null,
  deleteServiceTarget:null,
  deleteExtraTarget:null,
  resetConfirm:false,
  adminMsg:'',
  adminTab:'resumen',
  statsPeriod:'30d',
  statsFrom:'',
  statsTo:'',
  statsBucket:null,
  agendaDate:isoOf(new Date()),
  agendaView:'dia',
  agendaQuery:'',
  remEstado:'todos',
  remCanal:'todos',
  profileMsg:'',
  profileError:'',
  agendaStatus:'todas',
  agendaConfirm:null,
  closureDraft:{start:'',end:'',reason:'Vacaciones',note:''},
  closureEditingId:null,
  closureError:'',
  closureDeleteId:null,
  closurePending:null,
  pendingImage:null,
  imageError:null,
  newSvcImage:'',
  newSvcImageError:'',
  newSvcDraft:{name:'',cat:'Manicura',price:'',dur:'',desc:'',tag:'',url:''}
};
function saveAll(){
  if(isReal()){ scheduleSync(); return true; }
  state.lastSyncAt=Date.now();
  var ok=true;
  ok=store.set('services', state.services)&&ok;
  ok=store.set('extras', state.extras)&&ok;
  ok=store.set('avail', state.avail)&&ok;
  ok=store.set('closures', state.closures)&&ok;
  ok=store.set('bookingPolicy', state.bookingPolicy)&&ok;
  ok=store.set('gallery', state.gallery)&&ok;
  ok=store.set('gallerySettings', state.gallerySettings)&&ok;
  ok=store.set('bookings', state.bookings)&&ok;
  ok=store.set('notifications', state.notifications)&&ok;
  ok=store.set('users', state.users)&&ok;
  ok=store.set('reminders', state.reminders)&&ok;
  ok=store.set('session', state.sessionUserId?{userId:state.sessionUserId}:null)&&ok;
  return ok;
}

/* ---------- API del backend (solo modo real) ----------
   Rutas relativas sin barra inicial: funcionan en raíz y en subruta.
   Nunca se cachean (el service worker tampoco toca /api/). */
function apiFetch(path,opts){
  opts=opts||{};
  var init={method:opts.method||'GET',credentials:'same-origin',cache:'no-store',
    headers:{'Accept':'application/json'}};
  if(opts.body!==undefined){
    init.headers['Content-Type']='application/json';
    init.body=JSON.stringify(opts.body);
  }
  if(opts.keepalive) init.keepalive=true;
  var timer=null;
  if(window.AbortController){
    var ctrl=new AbortController();
    init.signal=ctrl.signal;
    timer=setTimeout(function(){ ctrl.abort(); },opts.timeout||10000);
  }
  return fetch(path,init).then(function(res){
    if(timer) clearTimeout(timer);
    return res.text().then(function(text){
      var data=null;
      try{ data=text?JSON.parse(text):null; }catch(e){}
      return {status:res.status,ok:res.ok,data:data};
    });
  },function(err){
    if(timer) clearTimeout(timer);
    throw err;
  });
}
function apiMessage(r,fallback){
  var d=r&&r.data;
  if(d&&(d.error||d.message)) return String(d.error||d.message);
  return fallback;
}
/* El bootstrap puede venir plano o envuelto en {bootstrap|data:{...}} */
function bootstrapData(data){
  if(!data||typeof data!=='object') return null;
  if(data.mode==='real') return data;
  if(data.bootstrap&&data.bootstrap.mode==='real') return data.bootstrap;
  if(data.data&&data.data.mode==='real') return data.data;
  return null;
}
function cloneJson(v){ return JSON.parse(JSON.stringify(v)); }
/* Aplica el estado del servidor sin tocar la navegación ni los borradores
   de pantalla (vista, pestaña, modal en curso quedan como están). */
function applyBootstrap(data){
  var user=data.user||null;
  state.services=normalizeServices(Array.isArray(data.services)?data.services:null);
  state.extras=Array.isArray(data.extras)?data.extras
    :JSON.parse(JSON.stringify(DEFAULT_EXTRAS));
  state.avail=(data.avail&&typeof data.avail==='object'&&Array.isArray(data.avail.days))
    ?data.avail:JSON.parse(JSON.stringify(DEFAULT_AVAIL));
  state.closures=normalizeClosures(data.closures||[]);
  state.bookingPolicy=normalizeBookingPolicy(data.bookingPolicy||null);
  state.holds=normalizeHolds(data.holds||[]);
  state.reminderEmailConfigured=data.reminderEmailConfigured===true;
  if(typeof data.syncVersion==='number') state.syncVersion=data.syncVersion;
  state.lastSyncAt=tsOf(data.syncUpdatedAt)||state.lastSyncAt||Date.now();
  state.syncConflict='';
  state.gallery=normalizeGallery(Array.isArray(data.gallery)?data.gallery:null);
  state.gallerySettings=normalizeGallerySettings(data.gallerySettings||null);
  state.bookings=normalizeBookings(data.bookings||[]);
  state.notifications=normalizeNotifications(data.notifications||[]);
  state.reminders=normalizeReminders(data.reminders||[]);
  state.users=normalizeUsers(data.users||[]);
  if(user&&user.id&&!userById(user.id))
    state.users=normalizeUsers(state.users.concat([user]));
  state.sessionUserId=user?user.id:null;
  if(state.galleryIndex>=state.gallery.length) state.galleryIndex=0;
  refreshUnlocked();
}
function fetchBootstrap(){
  return apiFetch('api/bootstrap',{timeout:4000}).then(function(r){
    return r.ok?bootstrapData(r.data):null;
  });
}
/* Recarga el estado del servidor (tras auth, logout o un 409/403).
   Solo repinta si no hay modal abierto ni se está escribiendo. */
function reloadBootstrap(announce){
  return fetchBootstrap().then(function(data){
    if(!data) return false;
    applyBootstrap(data);
    if(announce!==false) renderAfterServerSync();
    return true;
  }).catch(function(){ return false; });
}
function typingInField(){
  var ae=document.activeElement;
  return !!(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName||''));
}
function renderAfterServerSync(){
  refreshUnlocked();
  if(document.querySelector('#modalRoot .modal')||typingInField()){ renderNav(); return; }
  renderKeepScroll();
}

/* ---------- Sincronización con el servidor (modo real) ----------
   saveAll() programa un envío con debounce de 250 ms; nunca hay dos
   envíos a la vez. Si llegan cambios mientras uno viaja, al volver NO
   se aplica su bootstrap (pisaría las ediciones nuevas): se reenvía el
   estado actual. 409/403: aviso con el mensaje del servidor y recarga. */
var syncTimer=null, syncInFlight=false, syncDirty=false, syncGen=0, syncPromise=null;
function scheduleSync(){
  if(!isReal()) return;
  syncGen++;
  syncDirty=true;
  if(syncInFlight) return;
  clearTimeout(syncTimer);
  syncTimer=setTimeout(function(){ runSync(); },250);
}
function syncUserPayload(u){
  var c=cloneJson(u);
  delete c.hash; delete c.salt; delete c.algo;
  if(typeof c.created==='number') c.created=new Date(c.created).toISOString();
  if(!(typeof c.newPassword==='string'&&c.newPassword)) delete c.newPassword;
  return c;
}
function buildSyncPayload(){
  var user=currentUser();
  if(!user) return null; /* anónima: nada que sincronizar */
  var base={baseSyncVersion:state.syncVersion};
  if(bk&&bk.holdToken&&user.role!=='admin') base.holdToken=bk.holdToken;
  if(user.role==='admin'){
    return Object.assign(base,{
      services:cloneJson(state.services),
      extras:cloneJson(state.extras),
      avail:cloneJson(state.avail),
      closures:cloneJson(state.closures),
      gallery:cloneJson(state.gallery),
      gallerySettings:cloneJson(state.gallerySettings),
      bookingPolicy:cloneJson(state.bookingPolicy),
      bookings:cloneJson(state.bookings),
      notifications:cloneJson(state.notifications),
      users:state.users.map(syncUserPayload)
    });
  }
  return Object.assign(base,{
    bookings:cloneJson(state.bookings.filter(function(b){ return !b.busy; })),
    notifications:cloneJson(state.notifications),
    users:[syncUserPayload(user)]
  });
}
function noteSyncMeta(data){
  if(!data||typeof data!=='object') return;
  if(typeof data.syncVersion==='number') state.syncVersion=data.syncVersion;
  if(data.syncUpdatedAt) state.lastSyncAt=tsOf(data.syncUpdatedAt)||Date.now();
  if(typeof data.reminderEmailConfigured==='boolean')
    state.reminderEmailConfigured=data.reminderEmailConfigured;
  if(data.bookingPolicy) state.bookingPolicy=normalizeBookingPolicy(data.bookingPolicy);
  if(Array.isArray(data.holds)) state.holds=normalizeHolds(data.holds);
}
function runSync(){
  if(!isReal()) return Promise.resolve({ok:true,status:200,data:null});
  if(syncInFlight&&syncPromise) return syncPromise;
  var payload=buildSyncPayload();
  if(!payload){ syncDirty=false; return Promise.resolve({ok:true,status:200,data:null}); }
  syncInFlight=true;
  syncDirty=false;
  var genAtSend=syncGen;
  syncPromise=apiFetch('api/sync',{method:'POST',body:payload}).then(function(r){
    syncInFlight=false; syncPromise=null;
    if(r.ok){
      noteSyncMeta(r.data);
      state.lastSyncAt=Date.now();
      state.syncConflict='';
      if(syncDirty||syncGen!==genAtSend){ scheduleSync(); return r; }
      var data=bootstrapData(r.data);
      if(data){ applyBootstrap(data); renderAfterServerSync(); }
      return r;
    }
    if(r.data&&r.data.code==='sync-conflict'){
      /* No recargamos encima de las ediciones: la administradora decide
         cuándo recargar y revisar. Nada se ha sobrescrito. */
      state.syncConflict=apiMessage(r,'Otra sesión ha guardado cambios. Recarga los datos y revisa antes de volver a guardar.');
      toast(state.syncConflict);
      if(state.view==='admin'&&!document.querySelector('#modalRoot .modal')) renderKeepScroll();
      return r;
    }
    if(r.status===409||r.status===403){
      toast(apiMessage(r,'El servidor ha rechazado el cambio. Recargamos los datos actuales.'));
      reloadBootstrap(true);
      return r;
    }
    toast(apiMessage(r,'No se pudo guardar en el servidor. Revisa tu conexión e inténtalo de nuevo.'));
    return r;
  }).catch(function(){
    syncInFlight=false; syncPromise=null;
    toast('Sin conexión con el servidor: el cambio no se ha guardado todavía.');
    return {ok:false,status:0,data:null};
  });
  return syncPromise;
}
function syncNow(){
  clearTimeout(syncTimer);
  if(syncInFlight&&syncPromise){
    return syncPromise.then(function(){ return syncNow(); });
  }
  syncDirty=true;
  return runSync();
}

/* ---------- Utilidades ---------- */
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function fmtPrice(n){
  var dec = (Math.round(n*100)%100!==0) ? 2 : 0;
  return new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:dec,maximumFractionDigits:2}).format(n);
}
function fmtDur(min){
  min = Math.round(min);
  if(min<60) return min+' min';
  var h=Math.floor(min/60), m=min%60;
  return m ? h+' h '+m+' min' : h+' h';
}
function pad(n){ return (n<10?'0':'')+n; }
function toMin(t){ var p=String(t).split(':'); return (+p[0])*60+(+p[1]||0); }
function toTime(min){ return pad(Math.floor(min/60))+':'+pad(min%60); }
function isoOf(d){ return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function parseIso(iso){ var p=iso.split('-'); return new Date(+p[0], +p[1]-1, +p[2]); }
var DAYS_CORTOS = ['D','L','M','X','J','V','S']; /* índice = getDay(): 0 domingo */
var DAYS_LARGOS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
var MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
var MESES_CORTOS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function longDate(iso){ var d=parseIso(iso); return DAYS_LARGOS[d.getDay()]+', '+d.getDate()+' de '+MESES[d.getMonth()]; }
function uid(prefix){
  var chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s='';
  for(var i=0;i<6;i++) s+=chars[Math.floor(Math.random()*chars.length)];
  return prefix+'-'+s;
}
function svcById(id){ return state.services.filter(function(s){return s.id===id;})[0] || null; }
function extraById(id){ return state.extras.filter(function(e){return e.id===id;})[0] || null; }
function clockIcon(){ return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'; }

var toastTimer=null;
function toast(msg){
  var root=document.getElementById('toastRoot');
  root.innerHTML='<div class="toast" role="status">'+esc(msg)+'</div>';
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ root.innerHTML=''; },2600);
}

/* ============================================================
   App instalable desde la propia web (PWA, fuera de las tiendas)
   - Invitación automática propia («¿Quieres instalar…?»), nunca
     en frío ni interrumpiendo reserva, identificación o
     backoffice: aparece al cerrar la confirmación de una
     reserva, al entrar en Mis citas con una cita futura, o
     cuando el navegador avisa de que la instalación nativa está
     disponible y la usuaria ya ha interactuado con la web.
     Descartarla impone una pausa larga; los accesos manuales
     (sección, footer, Mi cuenta, Mis citas) quedan siempre.
   - Android/escritorio Chromium: se captura beforeinstallprompt
     en cuanto el navegador lo entrega y el toque en «Instalar»
     llama a prompt() en ese mismo gesto; si aún no existe
     evento, estado «Preparando instalación…» a la espera unos
     segundos y, si no llega, guía por el menú del navegador.
   - iPhone/iPad: Apple no ofrece API de instalación; al pulsar
     «Instalar» la misma hoja se transforma en guía animada de
     tres toques en Safari, sin fingir automatización total.
   - Ya instalada (standalone): nunca se invita; se muestra el
     estado. Sin promesas de push: los recordatorios del modo
     real llegan por correo desde el servidor.
   El prompt real necesita HTTPS (o localhost) con manifest y
   service worker relativos; en la demo de GitHub Pages también
   funciona, y la guía por plataforma cubre el resto.
   ============================================================ */
var pwaDeferredPrompt=null;   /* evento beforeinstallprompt guardado */
var pwaInstalledSession=false;/* appinstalled durante esta visita */
var pwaUserInteracted=false;  /* ya hubo un toque/tecla en esta visita */
var installInvite=null;       /* {reason, phase, note, linkMsg, linkFallback} */
var installInviteTimer=null;  /* aparición programada de la invitación */
var installPrepareTimer=null; /* espera del evento nativo tras «Instalar» */
var installInviteShownSession=false; /* una sola invitación por visita */
var installManualUsedSession=false;  /* ya usó un acceso manual: no insistir */
var pendingInstallInviteReason=null; /* invitación esperando a que se cierre un modal */
var INSTALL_PREPARE_MS=4000;  /* espera máxima de beforeinstallprompt */
/* URL pública canónica (opcional). Si queda vacía se usa el
   <link rel="canonical"> si existe y, en su defecto, la dirección
   actual sin parámetros sensibles. */
var PUBLIC_SITE_URL='';
var installSheet=null;        /* {platform:'android'|'ios'|'desktop', source, note, status} */
var INSTALL_OFFER_QUIET_MS=60*24*60*60*1000; /* no insistir tras ofrecer/descartar */

function detectPwa(){
  var ua=navigator.userAgent||'';
  var platform=navigator.platform||'';
  var touch=navigator.maxTouchPoints||0;
  var ipad=/iPad/.test(ua)||(platform==='MacIntel'&&touch>1);
  var ios=ipad||/iPhone|iPod/.test(ua);
  var android=/Android/.test(ua);
  var browser='otro';
  if(/SamsungBrowser/.test(ua)) browser='samsung';
  else if(/EdgiOS|EdgA|Edg\//.test(ua)) browser='edge';
  else if(/CriOS/.test(ua)) browser='chrome';
  else if(/FxiOS/.test(ua)) browser='firefox';
  else if(/OPR\/|Opera/.test(ua)) browser='opera';
  else if(/Chrome\//.test(ua)) browser='chrome';
  else if(/Firefox\//.test(ua)) browser='firefox';
  else if(/Safari\//.test(ua)) browser='safari';
  var standalone=false;
  try{
    standalone=!!(window.matchMedia&&(
      window.matchMedia('(display-mode: standalone)').matches
      ||window.matchMedia('(display-mode: fullscreen)').matches
      ||window.matchMedia('(display-mode: minimal-ui)').matches));
  }catch(e){}
  if(navigator.standalone===true) standalone=true;
  return {
    os:ios?'ios':android?'android':'desktop',
    browser:browser, ipad:ipad, standalone:standalone
  };
}
/* ¿Navegador de PC/escritorio? Se decide por plataforma, no por
   ancho de ventana: un PC con la ventana estrecha sigue siendo PC
   y un móvil o tablet grande sigue viéndola. iPhone/iPad (incluido
   el iPad que se anuncia como MacIntel táctil) y Android —móvil o
   tablet— nunca son escritorio. Un tablet en «modo escritorio»
   (UA genérico, puntero principal grueso y sin hover) tampoco.
   Windows, macOS y ChromeOS son PC aunque tengan pantalla táctil. */
function isDesktopBrowser(){
  if(detectPwa().os!=='desktop') return false;
  try{
    if(navigator.userAgentData&&navigator.userAgentData.mobile===true)
      return false;
  }catch(e){}
  var ua=navigator.userAgent||'';
  if(/Windows NT|Macintosh|CrOS/.test(ua)) return true;
  try{
    if((navigator.maxTouchPoints||0)>0&&window.matchMedia
      &&window.matchMedia('(pointer: coarse)').matches
      &&window.matchMedia('(hover: none)').matches)
      return false;
  }catch(e){}
  return true;
}
function pwaBrowserName(b){
  return {chrome:'Chrome',edge:'Edge',samsung:'Samsung Internet',
    firefox:'Firefox',opera:'Opera',safari:'Safari'}[b]||'tu navegador';
}
function pwaIsInstalled(){ return pwaInstalledSession||detectPwa().standalone; }
function installOfferQuiet(){
  var shown=+store.get('installOfferShownAt',0)||0;
  var dismissed=+store.get('installOfferDismissedAt',0)||0;
  var last=Math.max(shown,dismissed);
  return !!last&&(Date.now()-last)<INSTALL_OFFER_QUIET_MS;
}
function shouldOfferInstallAfterBooking(){
  return !pwaIsInstalled()&&!installOfferQuiet()
    &&!installInviteShownSession&&!installManualUsedSession;
}
/* ¿Hay algún modal abierto que la invitación no debe interrumpir?
   (reserva, identificación, reprogramar, aviso de retraso, cobro,
   recordatorios, backoffice y la propia hoja manual de instalación) */
function installModalOpen(){
  return !!(installSheet||cobro||adm||auth||remNotice||remPreview||late||resched||bk);
}
function hasFutureAppointment(){
  var user=currentUser();
  if(!user) return false;
  var now=Date.now();
  return ownBookings(user).some(function(b){
    return b.status==='confirmada'&&apptDateTime(b).getTime()>now;
  });
}
function installSvg(name,size){
  var s=size||22;
  var paths={
    tap:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8.5 15.5l2.4 2.4 4.6-4.9"/>',
    bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.6 3.2H4.4L6 16z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>',
    share:'<path d="M12 3v12M7.5 7L12 2.8 16.5 7"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    link:'<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-5.7-5.7L12 6.6"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 5.7 5.7L12 17.4"/>',
    plusSquare:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
    menuDots:'<circle cx="12" cy="5.5" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.7" fill="currentColor" stroke="none"/>',
    menuLines:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    check:'<path d="M4 12.5l5 5L20 6.5"/>',
    phone:'<rect x="7" y="2.8" width="10" height="18.4" rx="2.6"/><path d="M10.8 18.6h2.4"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    download:'<path d="M12 3v11M7.5 10L12 14.5 16.5 10"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'
  };
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    +'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    +(paths[name]||paths.phone)+'</svg>';
}
function installIconHtml(cls){
  return '<span class="'+cls+'"><img src="data:image/png;base64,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" alt="" width="192" height="192" loading="lazy" decoding="async"></span>';
}
function installStatusHtml(text){
  return '<p class="app-status" role="status"><span class="dot" aria-hidden="true"></span>'
    +esc(text||'Ya tienes la app en tu móvil')+'</p>';
}
function installContextNote(){
  var d=detectPwa();
  if(pwaIsInstalled())
    return '<strong>Ya tienes la app en tu móvil.</strong> Ábrela desde su icono en la pantalla de inicio para reservar en un toque.';
  if(d.os==='android'&&pwaDeferredPrompt)
    return '<strong>Tu navegador ya permite instalarla.</strong> Pulsa «Instalar en Android» y confirma: el icono quedará en tu pantalla de inicio.';
  if(d.os==='android')
    return 'Estás en un Android: pulsa «Instalar en Android» y, si tu navegador no muestra la ventana de instalación, te guiamos por su menú en tres toques.';
  if(d.os==='ios'&&d.browser==='safari')
    return 'Estás en '+(d.ipad?'un iPad':'un iPhone')+' con Safari: se añade en tres toques, <strong>Compartir → Añadir a pantalla de inicio → Añadir</strong>.';
  if(d.os==='ios')
    return 'Estás en '+esc(pwaBrowserName(d.browser))+' en tu '+(d.ipad?'iPad':'iPhone')
      +': para guardarla como app, ábrela en <strong>Safari</strong> y sigue los tres toques.';
  if(pwaDeferredPrompt)
    return 'Estás en un ordenador: puedes instalarla también aquí, o abrir esta misma web en tu móvil y guardarla en tu pantalla de inicio.';
  return 'Estás en un ordenador: abre esta misma web en el navegador de tu móvil y pulsa «Instalar app» para guardarla en tu pantalla de inicio.';
}
function refreshInstallNotes(){
  var nodes=document.querySelectorAll('[data-install-note]');
  for(var i=0;i<nodes.length;i++) nodes[i].innerHTML=installContextNote();
}
function installSectionActionsHtml(){
  if(pwaIsInstalled()) return installStatusHtml();
  var d=detectPwa();
  var androidCls=d.os==='ios'?'btn btn-ghost':'btn btn-solid';
  var iosCls=d.os==='ios'?'btn btn-solid':'btn btn-ghost';
  return '<div class="app-actions">'
    +'<button type="button" class="'+androidCls+'" data-action="install-open" data-platform="android" data-source="seccion">'
    +installSvg('download',18)+'Instalar en Android</button>'
    +'<button type="button" class="'+iosCls+'" data-action="install-open" data-platform="ios" data-source="seccion">'
    +installSvg('plusSquare',18)+'Instalar en iPhone</button>'
    +'</div>'
    +'<p class="app-note" data-install-note>'+installContextNote()+'</p>'
    +(d.os==='desktop'
      ? '<p style="margin-top:6px"><button type="button" class="link-btn" data-action="install-open" data-platform="desktop" data-source="seccion">Cómo pasarla a mi móvil</button></p>'
      : '')
    +'<p class="app-fineprint">Sin tiendas · Sin descargas pesadas · Se actualiza sola</p>';
}
function phoneMockupHtml(){
  var tiles=[
    ['Fotos','#EDE3CE','<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M5 18l5-5 3.5 3.5L17 13l3 3"/>'],
    ['Chats','#E4E8D8','<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4z"/>'],
    ['Cámara','#E9DFD2','<rect x="3" y="8" width="18" height="12" rx="3"/><circle cx="12" cy="14" r="3.4"/><path d="M8.5 8l1.4-2.6h4.2L15.5 8"/>'],
    ['Mapas','#DFE7DC','<path d="M12 21s6.5-5.4 6.5-10.4A6.5 6.5 0 0 0 5.5 10.6C5.5 15.6 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.4"/>'],
    ['Música','#F0E2DA','<path d="M9 18V6l10-2v11"/><circle cx="6.6" cy="18" r="2.6"/><circle cx="16.6" cy="15" r="2.6"/>'],
    ['Reloj','#E7E3D8','<circle cx="12" cy="12" r="8.6"/><path d="M12 7.5V12l3 2"/>'],
    ['Notas','#F2EAD2','<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/>']
  ];
  var tile=function(t){
    return '<div class="home-app"><span class="tile" style="background:'+t[1]+'">'
      +'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+t[2]+'</svg>'
      +'</span><span class="lab">'+t[0]+'</span></div>';
  };
  var nl='<div class="home-app is-nl"><span class="tile"><img src="data:image/png;base64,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" alt="" width="192" height="192"></span>'
    +'<span class="lab">Natalia López</span></div>';
  var dock=['#EDE3CE','#E4E8D8','#E9DFD2','#DFE7DC'].map(function(bg,i){
    return '<span class="tile" style="background:'+bg+'">'
      +'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">'
      +['<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
        '<circle cx="12" cy="12" r="8.6"/><path d="M3.5 12h17M12 3.4c2.4 2.3 3.6 5.2 3.6 8.6s-1.2 6.3-3.6 8.6c-2.4-2.3-3.6-5.2-3.6-8.6S9.6 5.7 12 3.4z"/>',
        '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
        '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3"/>'][i]
      +'</svg></span>';
  }).join('');
  return '<div class="phone-wrap" aria-hidden="true"><div class="phone"><div class="phone-screen">'
    +'<div class="phone-notch"></div>'
    +'<div class="phone-clock"><div class="time">10:00</div>'
    +'<div class="date">'+esc(shortSchedule())+'</div></div>'
    +'<div class="home-grid">'
    +tile(tiles[0])+tile(tiles[1])+tile(tiles[2])+tile(tiles[3])
    +nl+tile(tiles[4])+tile(tiles[5])+tile(tiles[6])
    +'</div>'
    +'<div class="phone-dock">'+dock+'</div>'
    +'</div></div></div>';
}
function renderInstallSection(){
  /* Solo móvil y tablet: en PC no se renderiza la sección (sin
     hueco ni separador). Los accesos discretos y la invitación
     tras reservar conservan su comportamiento. */
  if(isDesktopBrowser()) return '';
  return '<section class="block band-app" id="app"><div class="wrap"><div class="app-panel">'
    +'<div class="app-copy">'
    +'<p class="eyebrow">La app del estudio</p>'
    +'<h2>Lleva Natalia López Studio <em>en tu móvil</em></h2>'
    +'<p class="lead">Instálala directamente desde esta web, sin pasar por ninguna tienda. '
    +'Quedará como un icono más en tu pantalla de inicio, lista para tu próxima cita.</p>'
    +'<ul class="app-benefits">'
    +'<li><span class="bic">'+installSvg('tap',21)+'</span><span><strong>Reservar en un toque</strong>'
    +'<span>Abre el icono y elige tratamiento, día y hora, sin buscar la web cada vez.</span></span></li>'
    +'<li><span class="bic">'+installSvg('calendar',21)+'</span><span><strong>Mis citas siempre a mano</strong>'
    +'<span>Consulta, reprograma o cancela tus citas, y avisa al estudio si vas a llegar tarde.</span></span></li>'
    +'<li><span class="bic">'+installSvg('bell',21)+'</span><span><strong>Recordatorios con tu permiso</strong>'
    +'<span>Si los activas en Mi cuenta, '+esc(reminderChannelNote(''))+'</span></span></li>'
    +'</ul>'
    +installSectionActionsHtml()
    +'</div>'
    +phoneMockupHtml()
    +'</div></div></section>';
}
function installButtonLabel(){
  var d=detectPwa();
  if(d.os==='ios') return 'Añadir a pantalla de inicio';
  if(d.os==='desktop') return 'Instalar en mi móvil';
  return 'Instalar app';
}
function installCardHtml(){
  if(pwaIsInstalled()){
    return '<section class="install-card">'+installIconHtml('ic')
      +'<div class="txt"><h3>La app en tu móvil</h3>'
      +'<p>Ya la tienes guardada: ábrela desde su icono en la pantalla de inicio para reservar y ver tus citas en un toque.</p></div>'
      +installStatusHtml('App instalada')+'</section>';
  }
  return '<section class="install-card">'+installIconHtml('ic')
    +'<div class="txt"><h3>La app en tu móvil</h3>'
    +'<p>Guarda Natalia López Studio en tu pantalla de inicio, directamente desde esta web y sin tiendas. '
    +'Reservar y ver tus citas, en un toque.</p></div>'
    +'<button type="button" class="btn btn-solid btn-sm" data-action="install-open" data-platform="auto" data-source="cuenta">'
    +esc(installButtonLabel())+'</button></section>';
}
function installStripHtml(){
  if(pwaIsInstalled()){
    return '<div class="install-strip">'+installIconHtml('ic')
      +'<p><strong>Ya tienes la app en tu móvil.</strong> Ábrela desde su icono para ver tus citas en un toque.</p>'
      +installStatusHtml('App instalada')+'</div>';
  }
  return '<div class="install-strip">'+installIconHtml('ic')
    +'<p><strong>Ten tus citas a un toque.</strong> Guarda la app del estudio en tu pantalla de inicio, sin tiendas.</p>'
    +'<button type="button" class="btn btn-ghost btn-sm" data-action="install-open" data-platform="auto" data-source="citas">'
    +esc(installButtonLabel())+'</button></div>';
}
function footerInstallHtml(){
  if(pwaIsInstalled())
    return '<div class="footer-install">'+installStatusHtml('Ya tienes la app en tu móvil')+'</div>';
  return '<div class="footer-install"><button type="button" class="btn btn-sm" '
    +'data-action="install-open" data-platform="auto" data-source="footer">'
    +installSvg('phone',17)+'Instalar app</button></div>';
}

/* Pasos por plataforma: iconos dibujados en el estilo de la marca */
function installStep(icon,title,body){
  return {icon:icon,title:title,body:body};
}
function androidInstallSteps(){
  var d=detectPwa(), steps=[];
  if(d.os!=='android'){
    steps.push(installStep('phone','Abre esta web en tu Android',
      'En el navegador de tu móvil, entra en esta misma dirección web y vuelve a pulsar «Instalar en Android». '
      +'Si tu navegador muestra la ventana de instalación, confirma y ya está.'));
  }
  if(d.os==='android'&&d.browser==='samsung'){
    steps.push(installStep('menuLines','Toca el menú de Samsung Internet',
      'Es el botón <span class="menu-key">≡</span> de la barra inferior del navegador.'));
    steps.push(installStep('plusSquare','«Añadir página a» → «Pantalla de inicio»',
      'Dentro del menú, busca «Añadir página a» y elige «Pantalla de inicio».'));
  }else if(d.os==='android'&&d.browser==='edge'){
    steps.push(installStep('menuDots','Toca el menú de Edge',
      'Es el botón <span class="menu-key">···</span> de la barra inferior del navegador.'));
    steps.push(installStep('plusSquare','Toca «Añadir al teléfono»',
      'También puede llamarse «Instalar app» o «Añadir a pantalla de inicio», según la versión.'));
  }else{
    steps.push(installStep('menuDots','Toca el menú de tu navegador',
      'En Chrome es el botón <span class="menu-key">⋮</span> de arriba a la derecha.'));
    steps.push(installStep('plusSquare','Toca «Instalar app»',
      'Si no aparece así, busca «Añadir a pantalla de inicio» en el mismo menú.'));
  }
  steps.push(installStep('check','Confirma «Instalar» o «Añadir»',
    'El icono de Natalia López aparecerá en tu pantalla de inicio. Ábrelo desde ahí la próxima vez: '
    +'reservar y ver tus citas, en un toque.'));
  return steps;
}
function iosInstallSteps(){
  var d=detectPwa(), steps=[];
  var device=d.ipad?'iPad':'iPhone';
  if(d.os!=='ios'){
    steps.push(installStep('compass','Abre esta web en Safari, en tu iPhone',
      'En tu iPhone o iPad, entra en esta misma dirección web desde Safari. '
      +'La instalación en iOS se hace desde Safari, sin tiendas.'));
  }else if(d.browser!=='safari'){
    steps.push(installStep('compass','Ábrela en Safari',
      'Estás en '+esc(pwaBrowserName(d.browser))+', y en iOS la app se guarda desde Safari. '
      +'Copia la dirección de esta web desde la barra de tu navegador, pégala en Safari y sigue estos pasos.'));
  }
  steps.push(installStep('share','Toca «Compartir»',
    d.ipad
      ? 'Es el icono de la flecha hacia arriba, en la barra superior de Safari.'
      : 'Es el icono de la flecha hacia arriba, en la barra de Safari.'));
  steps.push(installStep('plusSquare','«Añadir a pantalla de inicio»',
    'Desliza la lista de opciones hasta encontrar «Añadir a pantalla de inicio» y tócala.'));
  steps.push(installStep('nl','Comprueba el nombre y toca «Añadir»',
    'Quedará como «Natalia López» en tu pantalla de inicio. Ábrela desde ese nuevo icono en tu '+device
    +' para reservar y ver tus citas en un toque.'));
  return steps;
}
function desktopInstallSteps(){
  return [
    installStep('phone','Abre esta web en tu móvil',
      'En tu teléfono, entra en esta misma dirección web desde el navegador. '
      +'Si te resulta más cómodo, envíatela a ti misma por tu app de mensajes habitual y ábrela desde ahí.'),
    installStep('download','Pulsa «Instalar app» en el móvil',
      'En Android puede salir la ventana de instalación del navegador; en iPhone se añade desde Safari. '
      +'Elige tu teléfono aquí debajo para ver los pasos exactos.'),
    installStep('nl','Quedará en tu pantalla de inicio',
      'Sin tiendas ni descargas pesadas, y se actualiza sola. Reservar y ver tus citas, en un toque.')
  ];
}
function installStepsHtml(steps){
  return '<ol class="install-steps">'+steps.map(function(st,i){
    var icon=st.icon==='nl'
      ? '<span class="sic"><img src="data:image/png;base64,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" alt="" width="192" height="192">'
        +'<span class="num">'+(i+1)+'</span></span>'
      : '<span class="sic">'+installSvg(st.icon,25)+'<span class="num">'+(i+1)+'</span></span>';
    return '<li>'+icon+'<span><strong>'+esc(st.title)+'</strong><p>'+st.body+'</p></span></li>';
  }).join('')+'</ol>';
}
/* Dónde está «Compartir» en Safari: barra dibujada con el icono en
   pulso y flecha hacia la zona real del navegador. Solo en iOS con
   Safari; en otro navegador iOS el primer paso ya manda a Safari. */
function iosPointerHtml(){
  var d=detectPwa();
  if(d.os!=='ios'||d.browser!=='safari') return '';
  var glyph=function(path){
    return '<span class="glyph"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" '
      +'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      +path+'</svg></span>';
  };
  var bar='<div class="safari-bar" aria-hidden="true">'
    +glyph('<path d="M14.5 5.5L8 12l6.5 6.5"/>')
    +glyph('<path d="M9.5 5.5L16 12l-6.5 6.5"/>')
    +'<span class="glyph is-share">'+installSvg('share',22)+'</span>'
    +glyph('<path d="M5 4.5h13a1.5 1.5 0 0 1 1.5 1.5v13.5H6.5A1.5 1.5 0 0 1 5 18z"/><path d="M5 18a1.5 1.5 0 0 1 1.5-1.5h13"/>')
    +glyph('<rect x="4" y="7" width="13" height="13" rx="2.5"/><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4H19a1.5 1.5 0 0 1 1.5 1.5V15A1.5 1.5 0 0 1 19 16.5h-2"/>')
    +'</div>';
  var arrow='<span class="arrow" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" '
    +'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
    +(d.ipad?'<path d="M12 20V5M6 11l6-6 6 6"/>':'<path d="M12 4v15M6 13l6 6 6-6"/>')
    +'</svg></span>';
  var where=d.ipad
    ? 'En tu iPad, <strong>Compartir</strong> está arriba a la derecha de Safari.'
    : 'En tu iPhone, <strong>Compartir</strong> está en la barra de Safari, justo debajo de esta hoja.';
  return '<div class="ios-pointer'+(d.ipad?' is-ipad':'')+'"><p class="lab">Dónde tocar primero</p>'
    +bar+'<p class="where">'+arrow+'<span>'+where+'</span></p></div>';
}
function iosSecurityNoteHtml(cls){
  return '<p class="'+(cls||'hint')+'" style="margin-top:14px">Apple pide estos tres toques por seguridad: '
    +'ninguna web puede instalarse sola en tu iPhone.</p>';
}
/* Enlace para abrir la web en el móvil desde el ordenador:
   URL pública canónica configurada si existe; si no, la actual
   sin credenciales, sin fragmento y sin parámetros sensibles. */
function cleanInstallUrl(raw){
  if(!raw||!String(raw).trim()) return '';
  try{
    var u=new URL(raw,window.location.href);
    if(u.protocol!=='http:'&&u.protocol!=='https:') return '';
    u.username=''; u.password=''; u.hash='';
    var drop=[];
    u.searchParams.forEach(function(value,key){
      if(/(token|secret|pass|pin|code|auth|session|key|email|mail|phone|telefono|nombre|user|cuenta|reserva|booking|cita)/i.test(key))
        drop.push(key);
    });
    drop.forEach(function(key){ u.searchParams.delete(key); });
    return u.href;
  }catch(e){ return ''; }
}
function installShareUrl(){
  var configured=cleanInstallUrl(PUBLIC_SITE_URL||'');
  if(configured) return configured;
  var canonical=document.querySelector('link[rel="canonical"]');
  var canonicalUrl=canonical?cleanInstallUrl(canonical.getAttribute('href')||''):'';
  if(canonicalUrl) return canonicalUrl;
  return cleanInstallUrl(window.location.href);
}
/* El bloque de enlace vive en la hoja manual o en la invitación,
   nunca en ambas a la vez: su estado se guarda en la que esté abierta */
function installLinkHolder(){ return installSheet||installInvite; }
function installLinkHtml(){
  var holder=installLinkHolder();
  var msg=(holder&&holder.linkMsg)||'';
  var fallback=!!(holder&&holder.linkFallback);
  return '<div class="install-link"><p class="lab">Envíate el enlace a tu móvil</p>'
    +'<div class="row">'
    +'<button type="button" class="btn btn-solid btn-sm" data-action="install-copy-link">'
    +installSvg('link',17)+'Copiar enlace</button>'
    +(typeof navigator.share==='function'
      ? '<button type="button" class="btn btn-ghost btn-sm" data-action="install-share-link">'
        +installSvg('share',17)+'Compartir enlace</button>'
      : '')
    +'</div>'
    +'<p class="install-link-status" data-install-link-status role="status" aria-live="polite"'
    +(msg?'':' hidden')+'>'+(msg?installSvg('check',16)+esc(msg):'')+'</p>'
    +'<div class="install-link-fallback" data-install-link-fallback'+(fallback?'':' hidden')+'>'
    +'<label for="installLinkField">Enlace de la web, listo para seleccionar y copiar:</label>'
    +'<input id="installLinkField" type="text" readonly data-action="install-link-field" value="'
    +esc(installShareUrl())+'">'
    +'</div></div>';
}
function setInstallLinkStatus(msg,fallback){
  var holder=installLinkHolder();
  if(holder){ holder.linkMsg=msg||''; holder.linkFallback=!!fallback; }
  var status=document.querySelector('[data-install-link-status]');
  if(status){
    status.innerHTML=msg?installSvg('check',16)+esc(msg):'';
    status.hidden=!msg;
  }
  var box=document.querySelector('[data-install-link-fallback]');
  if(box){
    box.hidden=!fallback;
    if(fallback){
      var field=box.querySelector('input');
      if(field){
        field.value=installShareUrl();
        field.focus();
        field.select();
      }
    }
  }
}
function legacyCopyInstallLink(url){
  var field=document.createElement('textarea');
  field.value=url;
  field.setAttribute('readonly','');
  field.style.position='fixed';
  field.style.opacity='0';
  document.body.appendChild(field);
  field.select();
  var ok=false;
  try{ ok=document.execCommand('copy'); }catch(e){ ok=false; }
  field.remove();
  return ok;
}
function copyInstallLink(){
  var url=installShareUrl();
  var done=function(){ setInstallLinkStatus('Enlace copiado',false); };
  var fail=function(){
    setInstallLinkStatus('No se ha podido copiar automáticamente. Selecciona el enlace y cópialo manualmente.',true);
  };
  if(!url){ fail(); return; }
  if(navigator.clipboard&&typeof navigator.clipboard.writeText==='function'){
    navigator.clipboard.writeText(url).then(done).catch(function(){
      if(legacyCopyInstallLink(url)) done(); else fail();
    });
  }else if(legacyCopyInstallLink(url)) done();
  else fail();
}
function shareInstallLink(){
  if(typeof navigator.share!=='function') return;
  var fail=function(){
    setInstallLinkStatus('No se ha podido compartir. Puedes copiar el enlace y enviártelo a tu móvil.',true);
  };
  try{
    var shared=navigator.share({
      title:'Natalia López Studio',
      text:'Abre la web del estudio en tu móvil y guarda la app en tu pantalla de inicio, sin tiendas.',
      url:installShareUrl()
    });
    if(shared&&typeof shared.then==='function'){
      shared.then(function(){ setInstallLinkStatus('Enlace compartido',false); })
        .catch(function(err){
          if(err&&err.name==='AbortError') return; /* cancelado por la usuaria */
          fail();
        });
    }
  }catch(e){ fail(); }
}
function renderInstallModal(root){
  var d=detectPwa();
  var platform=installSheet.platform;
  var prevBody=root.querySelector('.modal-body');
  /* Al cambiar de plataforma dentro de la hoja se empieza arriba;
     un re-render del mismo contenido conserva el scroll. */
  var prevScroll=(prevBody&&!installSheet.resetScroll)?prevBody.scrollTop:0;
  installSheet.resetScroll=false;
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  var title, sub, body, foot;
  var backLabel=(installSheet.source==='reserva'&&bk&&bk.done)?'Volver a mi reserva':'Cerrar';
  if(installSheet.status||pwaIsInstalled()){
    title='Ya tienes la app en tu móvil';
    sub='Natalia López Studio, en tu pantalla de inicio';
    body='<div class="install-hero">'+installIconHtml('ic')
      +'<span><strong>App instalada</strong>'
      +'<p>Ábrela desde su icono para reservar en un toque y ver tus citas. '
      +'Se actualiza sola: no tienes que descargar nada más.</p></span></div>'
      +'<p class="hint">Si un día la quitas de tu pantalla de inicio, puedes volver a guardarla desde esta web cuando quieras.</p>';
    foot='<button class="btn btn-ghost" data-action="install-close">'+backLabel+'</button>'
      +'<button class="btn btn-solid" data-action="install-goto-citas">Ver mis citas</button>';
  }else if(platform==='ios'){
    title='Instalar en tu '+(d.ipad&&d.os==='ios'?'iPad':'iPhone');
    sub='Desde Safari, sin tiendas';
    body='<div class="install-hero">'+installIconHtml('ic')
      +'<span><strong>Natalia López Studio en tu pantalla de inicio</strong>'
      +'<p>En iPhone no hay botón de descarga: se guarda desde Safari en tres toques. '
      +'Sin tiendas ni descargas pesadas, y se actualiza sola.</p></span></div>'
      +(installSheet.note?'<p class="hint" style="margin-bottom:16px">'+esc(installSheet.note)+'</p>':'')
      +iosPointerHtml()
      +'<div style="height:14px"></div>'
      +installStepsHtml(iosInstallSteps())
      +iosSecurityNoteHtml('hint')
      +'<div class="install-alt"><p class="lab">¿Tu móvil es Android?</p><div class="row">'
      +'<button type="button" class="btn btn-ghost btn-sm" data-action="install-open" data-platform="android" data-source="hoja">Ver pasos para Android</button>'
      +'</div></div>';
    foot='<button class="btn btn-solid" data-action="install-close">Entendido</button>';
  }else if(platform==='desktop'){
    title='Pásala a tu móvil';
    sub='Directamente desde esta web, sin tiendas';
    body='<div class="install-hero">'+installIconHtml('ic')
      +'<span><strong>La app del estudio, en tu pantalla de inicio</strong>'
      +'<p>Se instala desde la propia web: no hay que pasar por Google Play ni por la App Store.</p></span></div>'
      +(installSheet.note?'<p class="hint" style="margin-bottom:16px">'+esc(installSheet.note)+'</p>':'')
      +installLinkHtml()
      +installStepsHtml(desktopInstallSteps())
      +'<div class="install-alt"><p class="lab">Pasos según tu teléfono</p><div class="row">'
      +'<button type="button" class="btn btn-ghost btn-sm" data-action="install-open" data-platform="android" data-source="hoja">Android</button>'
      +'<button type="button" class="btn btn-ghost btn-sm" data-action="install-open" data-platform="ios" data-source="hoja">iPhone</button>'
      +'</div></div>';
    foot='<button class="btn btn-ghost" data-action="install-close">'+backLabel+'</button>'
      +(pwaDeferredPrompt
        ? '<button class="btn btn-solid" data-action="install-native" data-platform="desktop">Instalar en este ordenador</button>'
        : '<button class="btn btn-solid" data-action="install-close">Entendido</button>');
  }else{
    title='Instalar en Android';
    sub='Directamente desde esta web, sin tiendas';
    body='<div class="install-hero">'+installIconHtml('ic')
      +'<span><strong>Natalia López Studio en tu pantalla de inicio</strong>'
      +'<p>Sin Google Play ni descargas pesadas: se instala desde tu navegador y se actualiza sola.</p></span></div>'
      +(installSheet.note?'<p class="hint" style="margin-bottom:16px">'+esc(installSheet.note)+'</p>':'')
      +(d.os==='android'&&!pwaDeferredPrompt
        ? '<p class="hint" style="margin-bottom:16px">Estamos esperando la ventana de instalación de tu navegador: '
          +'si aparece, podrás confirmar aquí mismo con «Instalar ahora». Mientras tanto, estos son los pasos de su menú.</p>'
        : '')
      +installStepsHtml(androidInstallSteps())
      +'<p class="hint" style="margin-top:16px">¿No ves «Instalar app»? Busca «Añadir a pantalla de inicio» en el mismo menú del navegador.</p>'
      +'<div class="install-alt"><p class="lab">¿Tu móvil es iPhone?</p><div class="row">'
      +'<button type="button" class="btn btn-ghost btn-sm" data-action="install-open" data-platform="ios" data-source="hoja">Ver pasos para iPhone</button>'
      +'</div></div>';
    foot='<button class="btn btn-ghost" data-action="install-close">'+backLabel+'</button>'
      +(pwaDeferredPrompt&&d.os==='android'
        ? '<button class="btn btn-solid" data-action="install-native" data-platform="android">Instalar ahora</button>'
        : '<button class="btn btn-solid" data-action="install-close">Entendido</button>');
  }
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay">'
    +'<div class="modal small fixed-h install-sheet" role="dialog" aria-modal="true" aria-label="Instalar la app de Natalia López Studio">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Instalar la app</p><h2>'+esc(title)+'</h2>'
    +'<p class="muted" style="font-weight:300;margin-top:4px">'+esc(sub)+'</p></div>'
    +'<button class="x-btn" data-action="install-close" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'+body+'</div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'+foot+'</div></div>'
    +'</div></div>';
  if(prevScroll){ var nb=root.querySelector('.modal-body'); if(nb) nb.scrollTop=prevScroll; }
}
function openInstall(platform,source){
  /* Acceso manual: la invitación automática ya no insistirá en esta
     visita, y si estaba visible cede el sitio a la hoja manual */
  installManualUsedSession=true;
  if(installInvite) hideInstallInvite();
  var d=detectPwa();
  var target=(!platform||platform==='auto')?d.os:platform;
  if(pwaIsInstalled()){
    installSheet={platform:target,source:source||'',status:true};
    renderModal();
    return;
  }
  /* Android con prompt nativo disponible: el botón instala de verdad */
  if(target==='android'&&d.os==='android'&&pwaDeferredPrompt){
    triggerNativeInstall(source||'','android');
    return;
  }
  installSheet={platform:target,source:source||'',resetScroll:true};
  renderModal();
}
function closeInstallSheet(){
  var backToBooking=!!(installSheet&&installSheet.source==='reserva'&&bk&&bk.done);
  installSheet=null;
  if(backToBooking) renderModal(true);
  else closeModal(true);
}
/* Ventana nativa de instalación (BeforeInstallPromptEvent). Sin
   hooks se comporta como siempre (hoja manual); con hooks, la
   invitación automática decide qué mostrar en cada desenlace. */
function triggerNativeInstall(source,fallbackPlatform,hooks){
  if(!pwaDeferredPrompt){
    if(hooks&&hooks.onError){ hooks.onError(); return; }
    installSheet={platform:fallbackPlatform||detectPwa().os,source:source||'',resetScroll:true};
    renderModal();
    return;
  }
  var ev=pwaDeferredPrompt;
  pwaDeferredPrompt=null;
  refreshInstallNotes();
  var showNativeInstall=ev.prompt.bind(ev);
  var prompted;
  try{ prompted=showNativeInstall(); }
  catch(e){
    if(hooks&&hooks.onError){ hooks.onError(); return; }
    installSheet={platform:fallbackPlatform||'android',source:source||'',resetScroll:true,
      note:'Tu navegador no ha podido mostrar la ventana de instalación. Puedes hacerlo desde su menú, en tres toques:'};
    renderModal();
    return;
  }
  Promise.resolve(prompted)
    .then(function(){ return ev.userChoice; })
    .then(function(choice){
      if(choice&&choice.outcome==='accepted'){
        pwaInstalledSession=true;
        if(hooks&&hooks.onAccepted){ hooks.onAccepted(); return; }
        toast('App instalada: ya tienes Natalia López Studio en tu pantalla de inicio');
        if(installSheet) closeInstallSheet();
        updateInstallUi();
      }else if(hooks&&hooks.onDismissed){
        hooks.onDismissed();
      }else{
        installSheet={platform:fallbackPlatform||'android',source:source||'',resetScroll:true,
          note:'No pasa nada: también puedes instalarla cuando quieras desde el menú de tu navegador.'};
        renderModal();
      }
    })
    .catch(function(){
      if(hooks&&hooks.onError){ hooks.onError(); return; }
      installSheet={platform:fallbackPlatform||'android',source:source||'',resetScroll:true,
        note:'Tu navegador no ha podido completar la instalación. Puedes hacerlo desde su menú, en tres toques:'};
      renderModal();
    });
}
function updateInstallUi(){
  refreshInstallNotes();
  if(!pwaIsInstalled()) return;
  if(installInvite&&installInvite.phase!=='installed'){
    window.clearTimeout(installPrepareTimer); installPrepareTimer=null;
    installInvite.phase='installed'; installInvite.note='';
    renderInstallInvite(false);
  }
  if(state.view==='admin'){
    var foot=document.querySelector('.footer-install');
    if(foot) foot.outerHTML=footerInstallHtml();
    return;
  }
  renderKeepScroll();
  if(bk&&bk.done&&!installSheet) renderModal(true);
}

/* ============================================================
   Invitación automática de instalación
   Una sola vez por visita, con pausa larga si se descarta, y
   solo en el momento adecuado. Nunca en frío, nunca sobre un
   modal (reserva, identificación, backoffice…), nunca si ya
   está instalada. Siempre con consentimiento: nada se instala
   sin el toque de la usuaria en «Instalar» y, en Android, su
   confirmación en la ventana nativa del sistema.
   ============================================================ */
function installInviteBlocked(){
  if(pwaIsInstalled()) return true;
  if(installInviteShownSession||installManualUsedSession) return true;
  if(installOfferQuiet()) return true;
  if(state.view==='admin') return true;
  if(document.hidden) return true;
  return false;
}
function scheduleInstallInvite(reason,delay){
  if(installInvite||installInviteTimer) return;
  if(installInviteBlocked()) return;
  if(reason==='citas'&&!hasFutureAppointment()) return;
  if(reason==='bip'&&(!pwaDeferredPrompt||!pwaUserInteracted)) return;
  installInviteTimer=window.setTimeout(function(){
    installInviteTimer=null;
    tryShowInstallInvite(reason);
  },delay||900);
}
function tryShowInstallInvite(reason){
  if(installInvite||installInviteBlocked()) return;
  if(reason==='citas'&&(state.view!=='citas'||!hasFutureAppointment())) return;
  if(reason==='bip'&&(!pwaDeferredPrompt||!pwaUserInteracted)) return;
  if(installModalOpen()){ pendingInstallInviteReason=reason; return; }
  pendingInstallInviteReason=null;
  installInvite={reason:reason,phase:'ask',note:'',linkMsg:'',linkFallback:false};
  installInviteShownSession=true;
  store.set('installOfferShownAt',Date.now());
  renderInstallInvite(false);
}
function retryPendingInstallInvite(){
  if(!pendingInstallInviteReason||installModalOpen()) return;
  var reason=pendingInstallInviteReason;
  pendingInstallInviteReason=null;
  scheduleInstallInvite(reason,700);
}
function inviteBenefitText(){
  var d=detectPwa();
  var reason=installInvite?installInvite.reason:'';
  if(d.os==='ios')
    return reason==='reserva'
      ? 'Tu cita ya está guardada. Añade la app a tu pantalla de inicio y la próxima reserva será en un toque, sin tiendas.'
      : 'Añádela a tu pantalla de inicio y reserva y consulta tus citas en un toque, sin tiendas.';
  if(d.os==='android'&&pwaDeferredPrompt)
    return 'Tu navegador ya permite instalarla: un toque, confirmas y queda en tu pantalla de inicio para reservar y ver tus citas.';
  if(d.os==='android')
    return reason==='reserva'
      ? 'Tu cita ya está guardada. Instala la app y la próxima reserva será en un toque, sin tiendas ni descargas pesadas.'
      : 'Queda en tu pantalla de inicio para reservar y ver tus citas en un toque, sin tiendas ni descargas pesadas.';
  if(pwaDeferredPrompt)
    return 'Instálala en este ordenador, o pásala a tu móvil: tus citas siempre a un toque, sin tiendas.';
  return 'Pásala a tu móvil y guárdala en tu pantalla de inicio para reservar en un toque, sin tiendas.';
}
function inviteAskHtml(){
  var d=detectPwa();
  var primary=(d.os==='desktop'&&!pwaDeferredPrompt)
    ? '<button type="button" class="btn btn-solid" data-action="install-invite-accept">Pasarla a mi móvil</button>'
    : '<button type="button" class="btn btn-solid" data-action="install-invite-accept">Instalar</button>';
  var note=d.os==='ios'
    ? 'En '+(d.ipad?'iPad':'iPhone')+' se añade desde Safari en tres toques.'
    : 'Sin tiendas · Sin descargas pesadas · Se actualiza sola';
  return '<div class="invite-head">'+installIconHtml('ic')
    +'<span><h2 id="inviteTitle">¿Quieres instalar Natalia López Studio?</h2>'
    +'<p id="inviteBenefit" data-invite-benefit>'+esc(inviteBenefitText())+'</p></span></div>'
    +'<div class="invite-acts">'+primary
    +'<button type="button" class="btn btn-ghost" data-action="install-invite-dismiss">Ahora no</button></div>'
    +'<p class="invite-note">'+esc(note)+'</p>';
}
function invitePreparingHtml(){
  var native=installInvite.note==='native';
  return '<div class="invite-prep"><span class="invite-spinner" aria-hidden="true"></span>'
    +'<span><strong>'+(native?'Confirma la instalación':'Preparando instalación…')+'</strong>'
    +'<p>'+(native
      ? 'Confirma «Instalar» en la ventana de tu navegador y quedará en tu pantalla de inicio.'
      : 'Estamos pidiendo a tu navegador la ventana de instalación. Un momento…')
    +'</p></span></div>'
    +'<div class="invite-acts"><button type="button" class="btn btn-ghost" data-action="install-invite-dismiss">Ahora no</button></div>';
}
function inviteGuideHtml(){
  var d=detectPwa();
  var ios=d.os==='ios';
  var title=ios?'Tres toques en Safari':'Instálala desde el menú';
  var lead=ios
    ? 'En '+(d.ipad?'iPad':'iPhone')+' la app se guarda desde Safari. Sigue estos tres toques y quedará en tu pantalla de inicio.'
    : 'Se instala desde el menú de tu navegador, sin tiendas, y se actualiza sola.';
  var acts=(pwaDeferredPrompt&&!ios)
    ? '<button type="button" class="btn btn-solid" data-action="install-invite-native">Instalar ahora</button>'
      +'<button type="button" class="btn btn-ghost" data-action="install-invite-close">Entendido</button>'
    : '<button type="button" class="btn btn-solid" data-action="install-invite-close">Entendido</button>';
  return '<div class="invite-head">'+installIconHtml('ic')
    +'<span><h2 id="inviteTitle">'+esc(title)+'</h2><p>'+esc(lead)+'</p></span></div>'
    +(installInvite.note&&installInvite.note!=='native'
      ? '<p class="hint" style="margin-top:14px;text-align:left">'+esc(installInvite.note)+'</p>' : '')
    +(ios?iosPointerHtml():'')
    +installStepsHtml(ios?iosInstallSteps():androidInstallSteps())
    +(ios?iosSecurityNoteHtml('invite-note'):'')
    +'<div class="invite-acts" data-invite-acts>'+acts+'</div>';
}
function inviteLinkHtml(){
  var acts=pwaDeferredPrompt
    ? '<button type="button" class="btn btn-solid" data-action="install-invite-native">Instalar en este ordenador</button>'
      +'<button type="button" class="btn btn-ghost" data-action="install-invite-close">Entendido</button>'
    : '<button type="button" class="btn btn-solid" data-action="install-invite-close">Entendido</button>';
  return '<div class="invite-head">'+installIconHtml('ic')
    +'<span><h2 id="inviteTitle">Pásala a tu móvil</h2>'
    +'<p>Envíate el enlace, ábrelo en tu teléfono y pulsa «Instalar app»: quedará en tu pantalla de inicio, sin tiendas.</p></span></div>'
    +(installInvite.note&&installInvite.note!=='native'
      ? '<p class="hint" style="margin-top:14px;text-align:left">'+esc(installInvite.note)+'</p>' : '')
    +installLinkHtml()
    +'<div class="invite-acts" data-invite-acts>'+acts+'</div>';
}
function inviteInstalledHtml(){
  var d=detectPwa();
  var where=d.os==='desktop'?'en este ordenador':'en tu pantalla de inicio';
  return '<div class="invite-installed"><span class="ok" aria-hidden="true">'
    +installSvg('check',26)+'</span>'
    +'<span><h2 id="inviteTitle">App instalada</h2>'
    +'<p>Ya tienes Natalia López Studio '+where+'. Ábrela desde su icono para reservar y ver tus citas en un toque.</p></span></div>'
    +'<div class="invite-acts">'
    +'<button type="button" class="btn btn-solid" data-action="install-invite-citas">Ver mis citas</button>'
    +'<button type="button" class="btn btn-ghost" data-action="install-invite-close">Cerrar</button></div>';
}
function renderInstallInvite(focusSheet){
  var root=document.getElementById('installInviteRoot');
  if(!root) return;
  if(!installInvite){ root.innerHTML=''; return; }
  var body=installInvite.phase==='preparing' ? invitePreparingHtml()
    : installInvite.phase==='guide' ? inviteGuideHtml()
    : installInvite.phase==='link' ? inviteLinkHtml()
    : installInvite.phase==='installed' ? inviteInstalledHtml()
    : inviteAskHtml();
  var already=!!root.querySelector('.install-invite');
  root.innerHTML='<div class="install-invite-wrap"><div class="install-invite" role="dialog" '
    +'aria-labelledby="inviteTitle" aria-live="polite" tabindex="-1"'
    +(already?' style="animation:none"':'')+'>'
    +'<button type="button" class="invite-x" data-action="install-invite-dismiss" '
    +'aria-label="Cerrar invitación de instalación">✕</button>'
    +body+'</div></div>';
  if(focusSheet){
    var sheet=root.querySelector('.install-invite');
    if(sheet) sheet.focus({preventScroll:true});
  }
}
function hideInstallInvite(){
  window.clearTimeout(installPrepareTimer); installPrepareTimer=null;
  installInvite=null;
  var root=document.getElementById('installInviteRoot');
  if(root) root.innerHTML='';
}
function finishInstallInvite(recordDismiss){
  if(!installInvite) return;
  if(recordDismiss) store.set('installOfferDismissedAt',Date.now());
  window.clearTimeout(installPrepareTimer); installPrepareTimer=null;
  var invite=installInvite;
  installInvite=null;
  var root=document.getElementById('installInviteRoot');
  if(!root) return;
  var sheet=root.querySelector('.install-invite');
  var reduced=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hadFocus=sheet&&sheet.contains(document.activeElement);
  if(!sheet||reduced){ root.innerHTML=''; }
  else{
    sheet.classList.add('leaving');
    window.setTimeout(function(){
      if(!installInvite) root.innerHTML='';
    },300);
  }
  if(hadFocus){
    var target=document.querySelector('.mobile-nav [data-action="open-booking"]')
      ||document.querySelector('header.top [data-action="open-booking"]');
    if(target) target.focus({preventScroll:true});
  }
  return invite;
}
function dismissInstallInvite(){
  /* «Ahora no», la ✕ o Escape: pausa larga, sin insistir */
  finishInstallInvite(true);
}
function installInviteHooks(){
  return {
    onAccepted:function(){
      if(!installInvite) { updateInstallUi(); return; }
      window.clearTimeout(installPrepareTimer); installPrepareTimer=null;
      installInvite.phase='installed'; installInvite.note='';
      renderInstallInvite(true);
      updateInstallUi();
    },
    onDismissed:function(){
      /* Canceló en la ventana nativa: volver sin insistir */
      store.set('installOfferDismissedAt',Date.now());
      finishInstallInvite(false);
      toast('Sin problema: puedes instalarla cuando quieras desde «Instalar app».');
    },
    onError:function(){
      if(!installInvite) return;
      var d=detectPwa();
      installInvite.note='Tu navegador no ha podido mostrar la ventana de instalación. '
        +(d.os==='desktop'
          ? 'Puedes pasarla a tu móvil con este enlace:'
          : 'Puedes hacerlo desde su menú, en tres toques:');
      installInvite.phase=d.os==='desktop'?'link':'guide';
      renderInstallInvite(true);
    }
  };
}
function startInviteNativeInstall(){
  if(!installInvite) return;
  installInvite.phase='preparing';
  installInvite.note='native';
  renderInstallInvite(false);
  /* prompt() dentro del mismo gesto de la usuaria */
  triggerNativeInstall('invitacion',detectPwa().os,installInviteHooks());
}
function acceptInstallInvite(){
  if(!installInvite) return;
  if(pwaIsInstalled()){
    installInvite.phase='installed'; installInvite.note='';
    renderInstallInvite(true);
    return;
  }
  var d=detectPwa();
  if(d.os==='ios'){
    /* iOS no ofrece ventana programática: la misma hoja se
       transforma en la guía animada de tres toques */
    installInvite.phase='guide'; installInvite.note='';
    renderInstallInvite(true);
    return;
  }
  if(pwaDeferredPrompt){ startInviteNativeInstall(); return; }
  if(d.os==='desktop'){
    installInvite.phase='link'; installInvite.note='';
    renderInstallInvite(true);
    return;
  }
  /* Android sin evento todavía: breve espera escuchando su llegada;
     si no llega, guía por el menú del navegador, sin callejón */
  installInvite.phase='preparing'; installInvite.note='';
  renderInstallInvite(true);
  window.clearTimeout(installPrepareTimer);
  installPrepareTimer=window.setTimeout(function(){
    installPrepareTimer=null;
    if(!installInvite||installInvite.phase!=='preparing') return;
    installInvite.note='Tu navegador no ha mostrado la ventana automática. '
      +'Se hace desde su menú, en tres toques:';
    installInvite.phase='guide';
    renderInstallInvite(true);
  },INSTALL_PREPARE_MS);
}
/* El navegador acaba de avisar de que la instalación nativa está
   disponible: actualizar la invitación visible sin robar el foco */
function refreshInstallInviteForPrompt(){
  if(!installInvite) return;
  if(installInvite.phase==='preparing'&&installInvite.note!=='native'){
    window.clearTimeout(installPrepareTimer); installPrepareTimer=null;
    startInviteNativeInstall();
    return;
  }
  if(installInvite.phase==='ask'){
    var benefit=document.querySelector('[data-invite-benefit]');
    if(benefit) benefit.textContent=inviteBenefitText();
    return;
  }
  if(installInvite.phase==='guide'||installInvite.phase==='link'){
    var acts=document.querySelector('[data-invite-acts]');
    if(acts&&!acts.querySelector('[data-action="install-invite-native"]')){
      var d=detectPwa();
      var btn=document.createElement('button');
      btn.type='button';
      btn.className='btn btn-solid';
      btn.setAttribute('data-action','install-invite-native');
      btn.textContent=d.os==='desktop'?'Instalar en este ordenador':'Instalar ahora';
      acts.insertBefore(btn,acts.firstChild);
    }
  }
}
window.addEventListener('beforeinstallprompt',function(ev){
  /* Se guarda en cuanto el navegador lo entrega: es la única vía
     para lanzar después la ventana nativa con el toque de la usuaria */
  ev.preventDefault();
  pwaDeferredPrompt=ev;
  refreshInstallNotes();
  if(installInvite){ refreshInstallInviteForPrompt(); return; }
  if(installSheet&&(installSheet.platform==='android'||installSheet.platform==='desktop')){
    renderModal(true);
    return;
  }
  /* Momento adecuado solo si ya hubo interacción; si no, la primera
     interacción lo programará (nunca al entrar en frío) */
  scheduleInstallInvite('bip',1200);
});
window.addEventListener('appinstalled',function(){
  pwaDeferredPrompt=null;
  pwaInstalledSession=true;
  window.clearTimeout(installPrepareTimer); installPrepareTimer=null;
  if(installInvite){
    installInvite.phase='installed'; installInvite.note='';
    renderInstallInvite(false);
    updateInstallUi();
    return;
  }
  toast('App instalada: ya tienes Natalia López Studio en tu pantalla de inicio');
  if(installSheet) closeInstallSheet();
  updateInstallUi();
});
/* Primera interacción deliberada: si el navegador ya avisó de que
   puede instalarse, ese es el momento de preguntar, con un respiro */
function notePwaInteraction(){
  if(pwaUserInteracted) return;
  pwaUserInteracted=true;
  if(pwaDeferredPrompt&&!installInvite) scheduleInstallInvite('bip',1600);
}
document.addEventListener('pointerdown',notePwaInteraction,{passive:true});
document.addEventListener('touchstart',notePwaInteraction,{passive:true});
document.addEventListener('keydown',notePwaInteraction);
try{
  var standaloneQuery=window.matchMedia('(display-mode: standalone)');
  var onStandaloneChange=function(ev){
    if(ev.matches){ pwaInstalledSession=true; updateInstallUi(); }
  };
  if(standaloneQuery.addEventListener) standaloneQuery.addEventListener('change',onStandaloneChange);
  else if(standaloneQuery.addListener) standaloneQuery.addListener(onStandaloneChange);
}catch(e){}
/* Service worker: solo en ventana principal y HTTPS (o localhost),
   registrado con ruta relativa 'sw.js' para que su ámbito sea la
   carpeta de la web, también en la subruta de GitHub Pages. Cachea
   solo la carcasa; nunca /api/ ni datos privados (ver public/sw.js). */
function registerPwaServiceWorker(){
  if(!('serviceWorker' in navigator)) return;
  if(window.self!==window.top) return;
  var host=window.location.hostname;
  if(window.location.protocol!=='https:'&&host!=='localhost'&&host!=='127.0.0.1') return;
  navigator.serviceWorker.register('sw.js').catch(function(){});
}
registerPwaServiceWorker();

/* Arte SVG decorativo por categoría (sin imágenes externas) */
function artFor(category, seed){
  var palettes={
    'Manicura':['#F3E9D2','#E4CFA3','#C5A059'],
    'Pedicura':['#EDEFE3','#D2D8BE','#9AA583'],
    'Pestañas':['#F0EAE2','#DCCDBE','#A98F72'],
    'Tratamientos corporales':['#EBEEE7','#CBD2C2','#8F9B87'],
    'Labios':['#F6E7E1','#EAC9BC','#BE8A76'],
    'Cejas':['#F0E9DC','#DCCBA8','#A8844A']
  };
  var p=palettes[category]||palettes['Manicura'];
  var gid='g'+Math.abs(seed*7+category.length*13);
  return '<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
    +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1">'
    +'<stop offset="0" stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient></defs>'
    +'<rect width="400" height="150" fill="url(#'+gid+')"/>'
    +'<circle cx="330" cy="18" r="72" fill="none" stroke="'+p[2]+'" stroke-opacity=".45"/>'
    +'<circle cx="330" cy="18" r="48" fill="none" stroke="'+p[2]+'" stroke-opacity=".35"/>'
    +'<path d="M-10 118 Q 110 66 215 104 T 420 84" fill="none" stroke="'+p[2]+'" stroke-opacity=".55" stroke-width="1.4"/>'
    +'<path d="M-10 134 Q 120 88 230 120 T 420 102" fill="none" stroke="#FFFFFF" stroke-opacity=".65" stroke-width="1.4"/>'
    +'<circle cx="66" cy="46" r="4" fill="'+p[2]+'" fill-opacity=".7"/>'
    +'<circle cx="96" cy="34" r="2.4" fill="'+p[2]+'" fill-opacity=".5"/>'
    +'</svg>';
}

/* ---------- Identificación de clientas ---------- */
function normalizeEmail(v){ return String(v||'').trim().toLowerCase(); }
function validEmail(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(v)); }
function normalizePhone(v){
  var raw=String(v||'').trim().replace(/[\s.\-()]/g,'');
  if(raw.indexOf('00')===0) raw='+'+raw.slice(2);
  if(raw.charAt(0)==='+'){
    var d=raw.slice(1).replace(/\D/g,'');
    return d?'+'+d:'';
  }
  var digits=raw.replace(/\D/g,'');
  if(/^[6789]\d{8}$/.test(digits)) return '+34'+digits;
  return digits?'+'+digits:'';
}
function validPhone(v){ return /^\+[1-9]\d{7,14}$/.test(normalizePhone(v)); }
function phoneKey(v){ return normalizePhone(v).replace(/\D/g,''); }
function fmtPhone(v){
  var n=normalizePhone(v);
  if(/^\+34\d{9}$/.test(n)){
    var d=n.slice(3);
    return '+34 '+d.slice(0,3)+' '+d.slice(3,6)+' '+d.slice(6);
  }
  return n||String(v||'');
}
function defaultPrefs(){ return {recordatorios:true,r24:true,r12:true,r1:true,channel:'email'}; }
/* Permiso único de recordatorios: la clienta solo activa o desactiva los
   avisos; la frecuencia interna no se le muestra. Migración desde las
   preferencias anteriores por aviso: si tenía algún aviso activado, el
   permiso general queda activado; si los tenía todos desactivados,
   queda desactivado. */
function normalizePrefs(p,consent){
  var on;
  if(p&&typeof p==='object'&&typeof p.recordatorios==='boolean') on=p.recordatorios;
  else if(p&&typeof p==='object'&&('r24' in p||'r12' in p||'r1' in p)){
    on=(p.r24!==false||p.r12!==false||p.r1!==false);
  }
  else if(consent&&typeof consent.recordatorios==='boolean') on=consent.recordatorios;
  else on=true;
  return {
    recordatorios:on, r24:on, r12:on, r1:on,
    channel:(p&&['email','telefono','ambos'].indexOf(p.channel)!==-1)?p.channel:'email'
  };
}
function remindersAllowed(user){
  return !user||normalizePrefs(user.prefs,user.consent).recordatorios;
}
/* Canal real de recordatorios: solo se nombra el correo cuando el
   servidor confirma que el envío está configurado. La frecuencia
   interna nunca se muestra a la clienta. */
function reminderChannelNote(email){
  if(!isReal())
    return 'En esta demo te avisaremos dentro de la app si la tienes abierta; no se envía ningún correo real.';
  if(state.reminderEmailConfigured)
    return 'Te los enviaremos por correo electrónico'+(email?' a '+email:'')+'. Solo avisos de tus citas, nunca publicidad.';
  return 'Has dado permiso para recibirlos, pero el estudio aún no tiene activo el envío por correo electrónico: por ahora no podemos enviarte avisos fuera de la web. Cuando se active, los recibirás en tu correo registrado.';
}
function reminderConsentLabel(){
  return (isReal()&&state.reminderEmailConfigured)
    ? 'Quiero recibir recordatorios de mis citas por correo electrónico. Sin publicidad.'
    : 'Quiero recibir recordatorios de mis citas. Sin publicidad.';
}
/* Política de cambios configurable por administración */
function bookingPolicy(){
  return normalizeBookingPolicy(state.bookingPolicy);
}
function policyText(){
  var pol=bookingPolicy();
  return pol.text||DEFAULT_BOOKING_POLICY.text;
}
function policyNoticeHtml(extraCls){
  return '<div class="policy-note'+(extraCls?' '+extraCls:'')+'" role="note"><strong>Política de cambios.</strong> '
    +esc(policyText())+'</div>';
}
function canChangeBooking(b){
  if(!b||b.status!=='confirmada') return false;
  var start=apptDateTime(b).getTime();
  if(start<=Date.now()) return false;
  return start-Date.now()>=bookingPolicy().minNoticeHours*3600000;
}
function policyBlockedText(b){
  var h=bookingPolicy().minNoticeHours;
  return 'Esta cita ya está dentro del plazo de cambios del estudio'
    +(h?' ('+h+' h de antelación)':'')
    +'. Para reprogramarla o cancelarla, contacta con el estudio y lo revisamos contigo.';
}
function normalizeUsers(list){
  if(!Array.isArray(list)) return [];
  return list.filter(function(u){ return u&&u.id&&validEmail(u.email); }).map(function(u){
    var prefs=normalizePrefs(u.prefs,u.consent);
    var created=u.created||u.createdAt||Date.now();
    if(typeof created==='string'){ var ts=Date.parse(created); created=isNaN(ts)?Date.now():ts; }
    var out={
      id:u.id, nombre:String(u.nombre||u.name||''),
      telefono:normalizePhone(u.telefono||u.phone),
      email:normalizeEmail(u.email), salt:String(u.salt||''), hash:String(u.hash||''),
      algo:u.algo==='sha256'?'sha256':'demo', created:created,
      role:u.role==='admin'?'admin':'client',
      active:u.active!==false,
      prefs:prefs,
      consent:{
        privacidad:!u.consent||u.consent.privacidad!==false,
        recordatorios:prefs.recordatorios,
        at:(u.consent&&u.consent.at)||created
      }
    };
    /* Contraseña inicial/restablecida pendiente de enviar al servidor
       (solo viaja en el sync del modo real; nunca se persiste en demo) */
    if(typeof u.newPassword==='string'&&u.newPassword) out.newPassword=u.newPassword;
    return out;
  });
}
function normalizeReminders(list){
  if(!Array.isArray(list)) return [];
  var estados=['programado','pendiente','mostrado','cancelado','error','enviado','sin-proveedor'];
  return list.filter(function(r){ return r&&r.id&&r.bookingId&&tsOf(r.sendAt); }).map(function(r){
    return {
      id:r.id, bookingId:r.bookingId, userId:r.userId||null,
      offsetH:+r.offsetH||24, sendAt:tsOf(r.sendAt),
      channel:r.channel==='telefono'?'telefono':'email',
      destinatario:String(r.destinatario||''),
      plantilla:String(r.plantilla||('recordatorio-'+(+r.offsetH||24)+'h')),
      estado:estados.indexOf(r.estado)!==-1?r.estado:'programado',
      createdAt:tsOf(r.createdAt)||Date.now(), shownAt:tsOf(r.shownAt),
      sentAt:tsOf(r.sentAt),
      simulatedAt:tsOf(r.simulatedAt), error:String(r.error||'')
    };
  });
}
function userById(id){ return state.users.filter(function(u){return u.id===id;})[0]||null; }
function userByEmail(email){
  var e=normalizeEmail(email);
  return state.users.filter(function(u){return u.email===e;})[0]||null;
}
function userByPhone(tel){
  var k=phoneKey(tel);
  if(!k) return null;
  return state.users.filter(function(u){return phoneKey(u.telefono)===k;})[0]||null;
}
function currentUser(){ return state.sessionUserId?userById(state.sessionUserId):null; }
function firstName(nombre){ return String(nombre||'').trim().split(/\s+/)[0]||''; }

/* Contraseña en demo: hash con sal (SHA-256 vía WebCrypto), nunca en claro.
   Si WebCrypto no está disponible (contexto no seguro), se usa un hash local
   de demostración. En modo real la contraseña solo viaja a la API y el
   servidor la guarda con su algoritmo; aquí nunca llega el hash. */
function randomSalt(){
  try{
    var arr=new Uint8Array(16);
    (window.crypto||window.msCrypto).getRandomValues(arr);
    return Array.prototype.map.call(arr,function(b){return ('0'+b.toString(16)).slice(-2);}).join('');
  }catch(e){
    var s='';
    for(var i=0;i<32;i++) s+='0123456789abcdef'[Math.floor(Math.random()*16)];
    return s;
  }
}
function fallbackHash(str){
  var h1=0xdeadbeef^0, h2=0x41c6ce57^0;
  for(var i=0;i<str.length;i++){
    var ch=str.charCodeAt(i);
    h1=Math.imul(h1^ch,2654435761);
    h2=Math.imul(h2^ch,1597334677);
  }
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return ('0000000'+(h2>>>0).toString(16)).slice(-8)+('0000000'+(h1>>>0).toString(16)).slice(-8);
}
function hashPassword(password,salt){
  var subtle=window.crypto&&window.crypto.subtle;
  if(subtle&&window.TextEncoder){
    return subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+password)).then(function(buf){
      var hex=Array.prototype.map.call(new Uint8Array(buf),function(b){
        return ('0'+b.toString(16)).slice(-2);
      }).join('');
      return {hash:hex,algo:'sha256'};
    }).catch(function(){
      return {hash:fallbackHash(salt+':'+password),algo:'demo'};
    });
  }
  return Promise.resolve({hash:fallbackHash(salt+':'+password),algo:'demo'});
}
function verifyPassword(user,password){
  if(!user||!user.hash) return Promise.resolve(false);
  if(user.algo==='sha256'){
    return hashPassword(password,user.salt).then(function(r){
      return r.algo==='sha256'&&r.hash===user.hash;
    });
  }
  return Promise.resolve(fallbackHash(user.salt+':'+password)===user.hash);
}
function setSession(userId){
  state.sessionUserId=userId;
  store.set('session',userId?{userId:userId}:null);
}

/* Vincula a la cuenta las citas ya guardadas (reserva antigua o asignada por
   administración) que coincidan por correo o teléfono. No borra nada. */
function linkBookingsToUser(user){
  var changed=0;
  state.bookings.forEach(function(b){
    if(b.busy) return;
    var matchEmail=b.email&&normalizeEmail(b.email)===user.email;
    var matchPhone=b.telefono&&phoneKey(b.telefono)===phoneKey(user.telefono);
    if(!b.userId&&(matchEmail||matchPhone)){ b.userId=user.id; changed++; }
    if(b.userId===user.id){
      if(!b.email) b.email=user.email;
      state.reminders.forEach(function(r){
        if(r.bookingId===b.id&&!r.userId) r.userId=user.id;
      });
    }
  });
  return changed;
}
function ownBookings(user){
  if(!user) return [];
  return state.bookings.filter(function(b){ return b.userId===user.id; });
}

/* ---------- Recordatorios 24 h / 12 h / 1 h ----------
   Cada recordatorio guarda cita, usuaria, hora de envío, canal,
   destinatario, plantilla y estado. En modo real los programa y envía
   el servidor por correo (estados enviado / sin-proveedor); en demo no
   se envía nada real y, con la app abierta, el aviso se muestra dentro. */
var REM_OFFSETS=[24,12,1];
function apptDateTime(b){
  var d=parseIso(b.date), p=String(b.time).split(':');
  d.setHours(+p[0]||0,+p[1]||0,0,0);
  return d;
}
function fmtDateTime(ts){
  var d=new Date(ts);
  return longDate(isoOf(d))+' · '+pad(d.getHours())+':'+pad(d.getMinutes());
}
function remLabel(h){ return h===1?'1 hora antes':h+' horas antes'; }
function remEstadoLabel(e){
  return e==='programado'?'Programado':e==='pendiente'?'Pendiente de envío'
    :e==='enviado'?'Enviado'
    :e==='sin-proveedor'?'Sin proveedor configurado'
    :e==='mostrado'?'Mostrado en la app':e==='cancelado'?'Cancelado':'Error';
}
function bookingReminders(bookingId){
  return state.reminders.filter(function(r){return r.bookingId===bookingId;})
    .sort(function(a,b){return a.sendAt-b.sendAt;});
}
function cancelReminders(bookingId){
  var n=0;
  state.reminders.forEach(function(r){
    if(r.bookingId===bookingId&&(r.estado==='programado'||r.estado==='pendiente')){
      r.estado='cancelado'; n++;
    }
  });
  return n;
}
/* (Re)programa los recordatorios de una cita: cancela los pendientes y crea
   solo los que aún estén en el futuro (sin cascada de vencidos). */
function scheduleReminders(booking){
  if(!booking||booking.busy) return [];
  cancelReminders(booking.id);
  if(booking.status!=='confirmada') return [];
  var appt=apptDateTime(booking).getTime(), now=Date.now();
  if(appt<=now) return [];
  var user=booking.userId?userById(booking.userId):null;
  var prefs=user?normalizePrefs(user.prefs,user.consent):defaultPrefs();
  if(user&&!prefs.recordatorios) return [];
  var created=[];
  REM_OFFSETS.forEach(function(h){
    var sendAt=appt-h*3600000;
    if(sendAt<=now) return;
    var channels=prefs.channel==='ambos'?['email','telefono']
      :prefs.channel==='telefono'?['telefono']:['email'];
    channels.forEach(function(ch){
      var dest=ch==='email'
        ? normalizeEmail((user&&user.email)||booking.email||'')
        : normalizePhone((user&&user.telefono)||booking.telefono||'');
      var r={
        id:uid('REC').toLowerCase(), bookingId:booking.id,
        userId:user?user.id:(booking.userId||null),
        offsetH:h, sendAt:sendAt, channel:ch, destinatario:dest,
        plantilla:'recordatorio-'+h+'h',
        estado:dest?'programado':'error',
        createdAt:now, shownAt:null, simulatedAt:null,
        error:dest?'':(ch==='email'?'Sin correo registrado':'Sin teléfono registrado')
      };
      state.reminders.push(r);
      created.push(r);
    });
  });
  return created;
}
function syncUserReminders(user){
  ownBookings(user).forEach(function(b){
    if(b.status==='confirmada'&&apptDateTime(b).getTime()>Date.now()) scheduleReminders(b);
  });
}
/* Citas futuras confirmadas sin recordatorios (p. ej. guardadas antes de
   existir esta función): se programan al abrir la app. */
function ensureReminders(){
  if(isReal()) return; /* en real los programa el servidor */
  var now=Date.now();
  state.bookings.forEach(function(b){
    if(b.status==='confirmada'&&apptDateTime(b).getTime()>now&&!bookingReminders(b.id).length){
      scheduleReminders(b);
    }
  });
}
function refreshReminderStates(){
  if(isReal()) return false; /* el estado lo manda el servidor */
  var now=Date.now(), changed=false;
  state.reminders.forEach(function(r){
    if(r.estado==='programado'&&r.sendAt<=now){ r.estado='pendiente'; changed=true; }
  });
  return changed;
}
function reminderTemplate(r,b){
  var nombre=firstName(b.nombre)||'hola';
  var asunto='Recordatorio: tu cita en Natalia López Studio';
  var cuerpo='Hola, '+nombre+':\n\n'
    +'Te recordamos tu cita en Natalia López Studio.\n\n'
    +'Tratamiento: '+b.serviceName
    +(b.extraNames&&b.extraNames.length?' + '+b.extraNames.join(' · '):'')+'\n'
    +'Fecha: '+longDate(b.date)+'\n'
    +'Hora: '+b.time+' (duración aprox. '+fmtDur(bookingDuration(b))+', hora local del estudio)\n'
    +'Código de cita: '+b.id+'\n\n'
    +'Si necesitas cambiarla o cancelarla, entra en «Mis citas» con tu cuenta y gestiónala en un momento.\n\n'
    +'Te esperamos,\nNatalia López Studio';
  return {asunto:asunto,cuerpo:cuerpo};
}
/* Avisos vencidos de la usuaria identificada con la app abierta: se muestran
   dentro de la app y se marcan como mostrados (nunca como correo enviado). */
function checkDueReminders(){
  if(isReal()) return; /* en real el canal es el correo del servidor */
  var changed=refreshReminderStates();
  var user=currentUser();
  if(user&&!remindersAllowed(user)){
    var cancelled=false;
    state.reminders.forEach(function(r){
      if(r.userId===user.id&&(r.estado==='programado'||r.estado==='pendiente')){
        r.estado='cancelado'; cancelled=true;
      }
    });
    if(cancelled||changed) saveAll();
    return;
  }
  var modalOpen=!!document.querySelector('#modalRoot .modal');
  if(user&&!modalOpen&&!remNotice){
    var now=Date.now();
    var due=state.reminders.filter(function(r){
      if(r.userId!==user.id||r.estado!=='pendiente'||r.sendAt>now) return false;
      var b=state.bookings.filter(function(x){return x.id===r.bookingId;})[0];
      return b&&b.status==='confirmada'&&apptDateTime(b).getTime()>now;
    }).sort(function(a,b){return a.sendAt-b.sendAt;});
    if(due.length){
      due.forEach(function(r){ r.estado='mostrado'; r.shownAt=now; });
      remNotice=due.map(function(r){return r.id;});
      changed=true;
      saveAll();
      renderModal();
      return;
    }
  }
  if(changed) saveAll();
}


/* ---------- Aviso de llegada tarde → notificación del backoffice ----------
   La clienta avisa desde «Mis citas» y el aviso queda como notificación
   persistente para administración (sin leer / leído / resuelto / anulado),
   con copia de los datos de la cita para que se entienda aunque la cita
   cambie o se elimine. En esta demo persiste en el navegador y aparece en
   el backoffice al abrirlo (y al momento si está abierto en otra pestaña);
   en modo real el mismo registro se guarda en el servidor vía sync.
   Nunca se finge un push externo. */
function bookingById(id){
  return state.bookings.filter(function(b){return b.id===id;})[0]||null;
}
function normalizeNotifications(list){
  if(!Array.isArray(list)) return [];
  var estados=['sin-leer','leido','resuelto','anulado'];
  return list.filter(function(n){ return n&&n.id&&n.bookingId; }).map(function(n){
    var estado=estados.indexOf(n.estado)!==-1?n.estado:'sin-leer';
    var delay=+n.delayMin;
    if(LATE_DELAYS.indexOf(delay)===-1) delay=delay>0?Math.min(30,Math.max(5,Math.round(delay))):15;
    return {
      id:n.id, type:'llegada-tarde', bookingId:n.bookingId, userId:n.userId||null,
      delayMin:delay, plus:!!n.plus, message:String(n.message||'').slice(0,240),
      estado:estado,
      sinLeer:typeof n.sinLeer==='boolean'?n.sinLeer:estado==='sin-leer',
      nombre:String(n.nombre||''), telefono:String(n.telefono||''),
      email:String(n.email||''), serviceName:String(n.serviceName||''),
      date:String(n.date||''), time:String(n.time||''),
      createdAt:tsOf(n.createdAt)||Date.now(),
      updatedAt:tsOf(n.updatedAt)||tsOf(n.createdAt)||Date.now(),
      readAt:tsOf(n.readAt), resolvedAt:tsOf(n.resolvedAt),
      anuladoAt:tsOf(n.anuladoAt), anuladoTipo:String(n.anuladoTipo||''),
      anuladoMotivo:String(n.anuladoMotivo||''),
      ultimoEvento:String(n.ultimoEvento||''),
      history:Array.isArray(n.history)?n.history.filter(function(h){return h&&h.text;})
        .map(function(h){return {at:tsOf(h.at)||Date.now(),text:String(h.text)};}).slice(-12):[]
    };
  });
}
function lateLabel(delayMin,plus){
  return '+'+delayMin+' min'+(plus?' o más':'');
}
function lateEtaTime(date,time,delayMin){
  return toTime(toMin(time)+delayMin);
}
function fmtSentAt(ts){
  var d=new Date(ts), today=isoOf(new Date());
  var hora=pad(d.getHours())+':'+pad(d.getMinutes());
  if(isoOf(d)===today) return 'hoy a las '+hora;
  if(isoOf(d)===addDaysIso(today,-1)) return 'ayer a las '+hora;
  return longDate(isoOf(d))+' a las '+hora;
}
function activeLateNotice(bookingId){
  var found=state.notifications.filter(function(n){
    return n.bookingId===bookingId&&n.estado!=='anulado';
  }).sort(function(a,b){return b.updatedAt-a.updatedAt;});
  return found[0]||null;
}
function unreadNotifCount(){
  return state.notifications.filter(function(n){return n.sinLeer;}).length;
}
/* Solo citas propias, confirmadas y aún no terminadas: ni canceladas,
   ni completadas, ni pasadas. */
function canSendLateNotice(b,user){
  if(!b||!user||b.userId!==user.id||b.status!=='confirmada') return false;
  return apptDateTime(b).getTime()+bookingDuration(b)*60000>Date.now();
}
function lateWarningText(b,delayMin,plus){
  var eta=toMin(b.time)+delayMin, dur=bookingDuration(b);
  var lab=lateLabel(delayMin,plus);
  if(delayMin>=dur){
    return 'Ojo: con un retraso de '+lab+' llegarías a las '+toTime(eta)
      +', cuando tu cita ('+b.time+' – '+bookingEnd(b)+') ya debería haber terminado. '
      +'El estudio puede necesitar reprogramarla; aun así puedes enviar el aviso y te contactará.';
  }
  var next=state.bookings.filter(function(x){
    return x.id!==b.id&&x.date===b.date&&x.status!=='cancelada'&&toMin(x.time)>toMin(b.time);
  }).sort(function(a,c){return toMin(a.time)-toMin(c.time);})[0];
  /* Invasión clara: el tratamiento desplazado se comería 15 min o más de
     la siguiente cita (un retraso pequeño se absorbe acortando un poco). */
  if(next&&eta+dur-toMin(next.time)>=15){
    return 'Ojo: llegando a las '+toTime(eta)+' tu tratamiento invadiría la siguiente cita de las '
      +next.time+', así que el estudio puede necesitar acortarlo o reprogramarlo. '
      +'Aun así puedes enviar el aviso y te contactará.';
  }
  if(eta+dur-toMin(state.avail.close)>=15){
    return 'Ojo: llegando a las '+toTime(eta)+' tu tratamiento quedaría fuera del horario del estudio (hasta las '
      +state.avail.close+'), así que puede necesitar reprogramarse. Aun así puedes enviar el aviso.';
  }
  return '';
}
function notifSnapshot(n,b){
  n.userId=b.userId||n.userId;
  n.nombre=b.nombre||n.nombre;
  n.telefono=b.telefono||n.telefono;
  n.email=b.email||n.email;
  n.serviceName=b.serviceName||n.serviceName;
  n.date=b.date||n.date;
  n.time=b.time||n.time;
}
function pushNotifHistory(n,text){
  n.ultimoEvento=text;
  n.history=(n.history||[]).concat([{at:Date.now(),text:text}]).slice(-12);
}
/* Enviar o actualizar: la notificación vuelve a quedar sin leer para que
   administración vea el cambio aunque ya la hubiera leído o resuelto. */
function sendLateNotice(b,user,delayMin,plus,message){
  var now=Date.now();
  var n=activeLateNotice(b.id);
  var isUpdate=!!n;
  if(!n){
    n={id:uid('AVI').toLowerCase(),type:'llegada-tarde',bookingId:b.id,userId:user.id,
      delayMin:delayMin,plus:!!plus,message:'',estado:'sin-leer',sinLeer:true,
      nombre:'',telefono:'',email:'',serviceName:'',date:'',time:'',
      createdAt:now,updatedAt:now,readAt:null,resolvedAt:null,
      anuladoAt:null,anuladoTipo:'',anuladoMotivo:'',ultimoEvento:'',history:[]};
    state.notifications.push(n);
  }
  n.delayMin=delayMin; n.plus=!!plus;
  n.message=String(message||'').trim().slice(0,240);
  n.estado='sin-leer'; n.sinLeer=true;
  n.readAt=null; n.resolvedAt=null;
  n.anuladoAt=null; n.anuladoTipo=''; n.anuladoMotivo='';
  n.updatedAt=now;
  notifSnapshot(n,b);
  pushNotifHistory(n,(isUpdate?'Aviso actualizado por la clienta: ':'Aviso enviado por la clienta: ')
    +'llega tarde '+lateLabel(delayMin,plus)+', llegada prevista a las '
    +lateEtaTime(b.date,b.time,delayMin)+'.');
  return n;
}
/* Retirar el aviso o cancelar/completar/eliminar la cita lo anula. Si lo
   hace la clienta, vuelve a marcarse sin leer para que el estudio vea el
   cambio; si lo hace administración, no genera aviso nuevo. */
function annulLateNotice(bookingId,tipo,motivo,markUnread){
  var n=activeLateNotice(bookingId);
  if(!n) return null;
  n.estado='anulado';
  n.sinLeer=!!markUnread;
  n.anuladoAt=Date.now();
  n.anuladoTipo=tipo||'otro';
  n.anuladoMotivo=motivo||'Aviso anulado.';
  n.updatedAt=Date.now();
  pushNotifHistory(n,n.anuladoMotivo);
  return n;
}
/* La cita cambió (reprogramación, edición): el aviso se mantiene aplicado
   a la nueva fecha/hora y la notificación se actualiza en consecuencia. */
function syncLateNoticeAfterBookingChange(b,eventText,markUnread){
  var n=activeLateNotice(b.id);
  if(!n) return null;
  notifSnapshot(n,b);
  if(b.status!=='confirmada'){
    return annulLateNotice(b.id,b.status==='cancelada'?'cancelada':'completada',
      'La cita quedó '+statusLabel(b.status).toLowerCase()+'; aviso de retraso anulado.',markUnread);
  }
  n.updatedAt=Date.now();
  if(markUnread){ n.estado='sin-leer'; n.sinLeer=true; n.readAt=null; n.resolvedAt=null; }
  pushNotifHistory(n,eventText);
  return n;
}
/* Migración/reconciliación segura al abrir: un aviso activo cuya cita ya
   no existe o ya no está confirmada queda anulado, sin borrar el historial. */
function reconcileNotifications(){
  state.notifications.forEach(function(n){
    if(n.estado==='anulado') return;
    var b=bookingById(n.bookingId);
    if(!b){
      n.estado='anulado'; n.anuladoTipo='eliminada';
      n.anuladoMotivo='La cita ya no existe; aviso de retraso anulado.';
      n.anuladoAt=n.anuladoAt||Date.now(); n.updatedAt=Date.now();
      pushNotifHistory(n,n.anuladoMotivo);
    }else{
      notifSnapshot(n,b);
      if(b.status!=='confirmada'){
        n.estado='anulado';
        n.anuladoTipo=b.status==='cancelada'?'cancelada':'completada';
        n.anuladoMotivo='La cita quedó '+statusLabel(b.status).toLowerCase()+'; aviso de retraso anulado.';
        n.anuladoAt=n.anuladoAt||Date.now(); n.updatedAt=Date.now();
        pushNotifHistory(n,n.anuladoMotivo);
      }
    }
  });
}
function notifEstadoLabel(n){
  if(n.estado==='anulado') return 'Anulado'+(n.sinLeer?' · sin leer':'');
  if(n.estado==='sin-leer') return 'Sin leer';
  if(n.estado==='leido') return 'Leído';
  return 'Resuelto';
}
function notifTitle(n){
  if(n.estado==='anulado'){
    if(n.anuladoTipo==='retirado') return 'Aviso de retraso retirado';
    if(n.anuladoTipo==='cancelada') return 'Cita cancelada · aviso anulado';
    if(n.anuladoTipo==='completada') return 'Cita completada · aviso anulado';
    if(n.anuladoTipo==='eliminada') return 'Cita eliminada · aviso anulado';
    return 'Aviso de retraso anulado';
  }
  return 'Llega tarde '+lateLabel(n.delayMin,n.plus);
}
/* Sin leer primero y, dentro, las citas más próximas primero. */
function sortedNotifications(list){
  var now=Date.now();
  var apptTs=function(n){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(n.date||'')) return Infinity;
    return apptDateTime({date:n.date,time:n.time||'00:00'}).getTime();
  };
  return list.slice().sort(function(a,b){
    if(!!a.sinLeer!==!!b.sinLeer) return a.sinLeer?-1:1;
    var ta=apptTs(a), tb=apptTs(b);
    var pa=ta<now?1:0, pb=tb<now?1:0;
    if(pa!==pb) return pa-pb;
    if(ta!==tb) return pa?tb-ta:ta-tb;
    return b.updatedAt-a.updatedAt;
  });
}

/* ---------- Añadir al calendario ----------
   La cita es hora local del estudio (Europe/Madrid); se convierte al
   instante UTC correcto (con cambios de hora) para Google, Outlook y
   el .ics. Sin alarmas: no se duplica ni se revela la frecuencia de
   los recordatorios del estudio. */
function madridOffsetMs(instant){
  var parts=new Intl.DateTimeFormat('en-US',{timeZone:'Europe/Madrid',hourCycle:'h23',
    year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(instant);
  var v={};
  parts.forEach(function(part){ v[part.type]=+part.value; });
  var asUtc=Date.UTC(v.year,v.month-1,v.day,v.hour%24,v.minute,v.second);
  return asUtc-Math.floor(instant.getTime()/1000)*1000;
}
function madridWallToUtc(y,mo,d,h,mi){
  try{
    var guess=Date.UTC(y,mo-1,d,h,mi,0);
    var utc=guess-madridOffsetMs(new Date(guess));
    return new Date(guess-madridOffsetMs(new Date(utc)));
  }catch(e){
    return new Date(y,mo-1,d,h,mi,0);
  }
}
function bookingStartUtc(b){
  var p=String(b.date).split('-'), t=String(b.time).split(':');
  return madridWallToUtc(+p[0],+p[1],+p[2],+t[0]||0,+t[1]||0);
}
function bookingEndUtc(b){
  return new Date(bookingStartUtc(b).getTime()+bookingDuration(b)*60000);
}
function fmtUtcCal(d){
  return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())
    +'T'+pad(d.getUTCHours())+pad(d.getUTCMinutes())+pad(d.getUTCSeconds())+'Z';
}
function calTitle(b){ return b.serviceName+' · Natalia López Studio'; }
function calDescription(b){
  var lines=[
    'Código de cita: '+b.id,
    'Tratamiento: '+b.serviceName
  ];
  if(b.extraNames&&b.extraNames.length) lines.push('Complementos: '+b.extraNames.join(' · '));
  lines.push('Total: '+(b.desde?'desde ':'')+fmtPrice(b.total));
  if(b.notas) lines.push('Notas: '+b.notas);
  lines.push('Natalia López Studio');
  return lines.join('\n');
}
function googleCalUrl(b){
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    +'&text='+encodeURIComponent(calTitle(b))
    +'&dates='+fmtUtcCal(bookingStartUtc(b))+'/'+fmtUtcCal(bookingEndUtc(b))
    +'&details='+encodeURIComponent(calDescription(b))
    +'&location='+encodeURIComponent('Natalia López Studio');
}
function outlookCalUrl(b){
  return 'https://outlook.live.com/calendar/0/deeplink/compose'
    +'?path='+encodeURIComponent('/calendar/action/compose')+'&rru=addevent'
    +'&subject='+encodeURIComponent(calTitle(b))
    +'&startdt='+encodeURIComponent(bookingStartUtc(b).toISOString())
    +'&enddt='+encodeURIComponent(bookingEndUtc(b).toISOString())
    +'&body='+encodeURIComponent(calDescription(b))
    +'&location='+encodeURIComponent('Natalia López Studio');
}
function icsEscape(s){
  return String(s==null?'':s).replace(/\\/g,'\\\\').replace(/;/g,'\\;')
    .replace(/,/g,'\\,').replace(/\r\n|\r|\n/g,'\\n');
}
function icsFold(line){
  var out='', cur='', bytes=0;
  Array.from(line).forEach(function(ch){
    var c=ch.codePointAt(0);
    var n=c<128?1:c<2048?2:c<65536?3:4;
    if(bytes+n>75){
      /* No partir una secuencia de escape (\n, \;, \,) entre líneas */
      var carry='', tail=cur.match(/\\+$/);
      if(tail&&tail[0].length%2===1){ carry='\\'; cur=cur.slice(0,-1); }
      out+=cur+'\r\n '; cur=carry; bytes=1+carry.length;
    }
    cur+=ch; bytes+=n;
  });
  return out+cur;
}
function icsContent(b){
  var lines=[
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Natalia Lopez Studio//Reservas//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:cita-'+String(b.id).toLowerCase()+'@natalia-lopez-studio',
    'DTSTAMP:'+fmtUtcCal(new Date()),
    'DTSTART:'+fmtUtcCal(bookingStartUtc(b)),
    'DTEND:'+fmtUtcCal(bookingEndUtc(b)),
    'SUMMARY:'+icsEscape(calTitle(b)),
    'LOCATION:'+icsEscape('Natalia López Studio'),
    'DESCRIPTION:'+icsEscape(calDescription(b)),
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'SEQUENCE:'+(+b.calSeq||0),
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  return lines.map(icsFold).join('\r\n')+'\r\n';
}
function icsFilename(b){
  return 'cita-natalia-lopez-studio-'+String(b.id).toLowerCase()+'.ics';
}
function calendarActionsHtml(b,plain){
  return '<div class="cal-actions'+(plain?' plain':'')+'">'
    +'<span class="cal-lab">Añadir al calendario</span>'
    +'<div class="cal-btns">'
    +'<a class="btn btn-ghost btn-sm" href="'+esc(googleCalUrl(b))+'" target="_blank" rel="noopener">Añadir a Google Calendar</a>'
    +'<a class="btn btn-ghost btn-sm" href="'+esc(outlookCalUrl(b))+'" target="_blank" rel="noopener">Añadir a Outlook</a>'
    +'<a class="btn btn-ghost btn-sm" href="data:text/calendar;charset=utf-8,'
    +encodeURIComponent(icsContent(b))+'" download="'+esc(icsFilename(b))+'">Descargar para Apple/Outlook (.ics)</a>'
    +'</div></div>';
}

/* ---------- Cierres por vacaciones / festivos ---------- */
function closureFor(iso){
  if(!iso) return null;
  return state.closures.filter(function(c){ return iso>=c.start&&iso<=c.end; })[0]||null;
}
function closureRangeText(c){
  if(c.start===c.end) return longDate(c.start);
  var a=parseIso(c.start), b=parseIso(c.end);
  return a.getDate()+' de '+MESES[a.getMonth()]+(a.getFullYear()!==b.getFullYear()?' de '+a.getFullYear():'')
    +' – '+b.getDate()+' de '+MESES[b.getMonth()]+' de '+b.getFullYear();
}
function closureDays(c){
  return Math.round((parseIso(c.end)-parseIso(c.start))/86400000)+1;
}
function closureLabel(c){
  return c.reason+(c.note?' · '+c.note:'');
}
function closureStatus(c){
  var today=isoOf(new Date());
  if(c.end<today) return 'pasado';
  if(c.start<=today&&today<=c.end) return 'en curso';
  return 'próximo';
}
function nextClosure(){
  var today=isoOf(new Date());
  return state.closures.filter(function(c){return c.end>=today;})
    .sort(function(a,b){return a.start.localeCompare(b.start);})[0]||null;
}

/* ---------- Disponibilidad ---------- */
function bookingDuration(b){ return b.duration || 45; }
function availableSlots(iso, durationMin, excludeId){
  var d=parseIso(iso);
  if(closureFor(iso)) return [];
  if(state.avail.days.indexOf(d.getDay())===-1) return [];
  var open=toMin(state.avail.open), close=toMin(state.avail.close), slot=+state.avail.slot||45;
  var now=new Date(), isToday = iso===isoOf(now);
  var earliest = isToday ? (now.getHours()*60+now.getMinutes()+45) : 0;
  var busy=state.bookings.filter(function(b){
    return b.status!=='cancelada' && b.date===iso && b.id!==excludeId;
  }).concat(normalizeHolds(state.holds).filter(function(h){
    return h.date===iso&&h.id!==excludeId;
  })).map(function(b){ var s=toMin(b.time); return [s, s+bookingDuration(b)]; });
  var out=[];
  for(var cur=open; cur+durationMin<=close; cur+=slot){
    if(cur<earliest) continue;
    var clash=busy.some(function(iv){ return cur<iv[1] && cur+durationMin>iv[0]; });
    if(!clash) out.push(toTime(cur));
  }
  return out;
}
function nextDays(n){
  var out=[], today=new Date(); today.setHours(0,0,0,0);
  for(var i=0;i<n;i++){ var d=new Date(today); d.setDate(today.getDate()+i); out.push(d); }
  return out;
}
function scheduleText(){
  var order=[1,2,3,4,5,6,0];
  var open=order.filter(function(d){return state.avail.days.indexOf(d)!==-1;});
  var closed=order.filter(function(d){return state.avail.days.indexOf(d)===-1;});
  var names=function(arr){return arr.map(function(d){return DAYS_LARGOS[d];}).join(', ');};
  var txt = open.length ? names(open)+': '+state.avail.open+' – '+state.avail.close : 'Sin días abiertos';
  if(closed.length) txt += ' · '+(closed.length===1?'Cerrado el ':'Cerrado: ')+names(closed).toLowerCase();
  var nc=nextClosure();
  if(nc) txt += '. Próximo cierre: '+closureRangeText(nc)+' ('+closureLabel(nc)+')';
  return txt;
}
/* Dato duro breve para portada y cierre, siempre desde el horario real */
function shortSchedule(){
  var cortos=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  var order=[1,2,3,4,5,6,0];
  var open=order.filter(function(d){return state.avail.days.indexOf(d)!==-1;});
  if(!open.length) return state.avail.open+'–'+state.avail.close;
  var contiguous=open.length>2&&open.every(function(d,i){return i===0||d===open[i-1]+1;});
  var dias=contiguous?cortos[open[0]]+'–'+cortos[open[open.length-1]]
    : open.map(function(d){return cortos[d];}).join(' · ');
  return dias+' · '+state.avail.open+'–'+state.avail.close;
}
/* Precio real más bajo de una categoría activa (para la portada) */
function minPriceIn(category){
  var prices=state.services.filter(function(s){return s.active&&s.category===category;})
    .map(function(s){return +s.price;}).filter(function(p){return isFinite(p);});
  return prices.length?Math.min.apply(null,prices):null;
}

/* ---------- Navegación ---------- */
function renderNav(){
  var user=currentUser();
  var nav=[['home','Inicio'],['citas','Mis citas']];
  if(user) nav.push(['cuenta','Hola, '+firstName(user.nombre)]);
  if(state.unlocked) nav.push(['admin','Backoffice']);
  var unread=state.unlocked?unreadNotifCount():0;
  var navHtml=nav.map(function(n){
    var badge=(n[0]==='admin'&&unread)
      ? '<span class="nav-badge" aria-label="'+unread+(unread===1?' notificación sin leer':' notificaciones sin leer')+'">'+unread+'</span>' : '';
    return '<button data-action="nav" data-view="'+n[0]+'" class="'+(state.view===n[0]?'active':'')+'"'+(state.view===n[0]?' aria-current="page"':'')+'>'+esc(n[1])+badge+'</button>';
  }).join('');
  if(!user){
    navHtml+='<button data-action="open-auth" data-mode="registro" class="'+(state.view==='cuenta'?'active':'')+'">Identifícate</button>';
  }
  document.getElementById('mainNav').innerHTML=navHtml;
  var icons={
    home:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    citas:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    cuenta:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    admin:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
  };
  var fab='<button class="fab" data-action="open-booking" aria-label="Reservar cita"><span class="plus" aria-hidden="true">+</span>Reservar</button>';
  var btn=function(view,label,icon){
    return '<button data-action="nav" data-view="'+view+'" class="'+(state.view===view?'active':'')+'"'+(state.view===view?' aria-current="page"':'')+'>'+icon+label+'</button>';
  };
  var btnCuenta=user
    ? btn('cuenta','Mi cuenta',icons.cuenta)
    : '<button data-action="open-auth" data-mode="registro">'+icons.cuenta+'Identifícate</button>';
  document.getElementById('mobileNav').innerHTML =
    btn('home','Inicio',icons.home)+btn('citas','Mis citas',icons.citas)+fab+btnCuenta
    +(state.unlocked
      ? '<button data-action="nav" data-view="admin" class="'+(state.view==='admin'?'active':'')+'">'
        +icons.admin+'Backoffice'
        +(unread?'<span class="nav-badge" aria-label="'+unread+(unread===1?' notificación sin leer':' notificaciones sin leer')+'">'+unread+'</span>':'')
        +'</button>'
      : '');
}
function go(view){
  if(view==='admin'&&isReal()&&!refreshUnlocked()){
    openAuth('login',{admin:true},
      'La administración entra con su cuenta: inicia sesión con el correo de administración del estudio.');
    return;
  }
  /* La invitación no sigue a la usuaria entre vistas */
  if(installInvite) hideInstallInvite();
  state.view=view; render(); window.scrollTo({top:0});
  /* Invitación automática: al entrar en Mis citas con una cita
     futura; en el backoffice nunca interrumpe */
  if(view==='admin'){ if(installInvite) hideInstallInvite(); return; }
  if(view==='citas') scheduleInstallInvite('citas',900);
  else retryPendingInstallInvite();
}

/* ---------- Vista Inicio ---------- */
function serviceCard(s,i){
  var priceHtml=(s.desde?'<small>desde&nbsp;</small>':'')+fmtPrice(s.price);
  return '<article class="svc" style="animation-delay:'+(i*60)+'ms">'
    +(s.active?'':'<div class="veil"><span>Próximamente</span></div>')
    +'<div class="svc-art">'+artFor(s.category,i+1)
    +(s.image?'<img class="svc-img" src="'+esc(s.image)+'" alt="Imagen de '+esc(s.name)+'" loading="lazy" decoding="async" onerror="this.remove()">':'')
    +'<span class="cat-tag">'+esc(s.category)+'</span></div>'
    +'<div class="svc-body"><h3>'+esc(s.name)+'</h3>'
    +(s.tag?'<p class="svc-tag">'+esc(s.tag)+'</p>':'')
    +'<p class="desc">'+esc(s.desc||'')+'</p>'
    +'<div class="svc-foot"><span class="price">'+priceHtml+'</span>'
    +'<span class="dur">'+clockIcon()+fmtDur(s.duration)+'</span>'
    +'<button class="btn btn-solid btn-sm" data-action="open-booking" data-service="'+esc(s.id)+'" '+(s.active?'':'disabled')+'>Reservar cita</button>'
    +'</div></div></article>';
}
function complementCard(e,i){
  return '<article class="comp" style="animation-delay:'+(i*40)+'ms"><h4>'+esc(e.name)+'</h4>'
    +'<span class="dur">'+clockIcon()+'+'+fmtDur(e.duration)+'</span>'
    +'<div class="row"><span class="price">+'+fmtPrice(e.price)+'</span>'
    +'<button class="add" data-action="open-booking" data-extra="'+esc(e.id)+'">Añadir</button></div></article>';
}
/* ---------- Carrusel de trabajos realizados (frontend) ---------- */
function visibleGallerySlides(){
  return state.gallery.filter(function(g){ return g.visible; });
}
function gallerySlideById(id){
  return state.gallery.filter(function(g){ return g.id===id; })[0]||null;
}
/* Panel abstracto elegante para diapositivas de muestra sin foto real:
   arcos, círculos concéntricos y líneas finas en la paleta de la marca */
function galleryArtFor(category, seed){
  var palettes={
    'Manicura':['#F6EEDC','#E4CFA3','#C5A059'],
    'Pedicura':['#EFF1E6','#D2D8BE','#9AA583'],
    'Nail Art':['#F7EAE3','#EAC9BC','#BE8A76'],
    'Extras':['#F3EFE6','#DCCBA8','#A8844A'],
    'Pestañas':['#F2ECE3','#DCCDBE','#A98F72'],
    'Tratamientos corporales':['#EEF0EA','#CBD2C2','#8F9B87'],
    'Labios':['#F8E9E3','#EAC9BC','#BE8A76'],
    'Cejas':['#F2EBDD','#DCCBA8','#A8844A']
  };
  var p=palettes[category]||palettes['Manicura'];
  var gid='gal'+String(seed).replace(/[^a-zA-Z0-9]/g,'');
  return '<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
    +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1">'
    +'<stop offset="0" stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient></defs>'
    +'<rect width="800" height="500" fill="url(#'+gid+')"/>'
    +'<path d="M300 470 L300 240 A100 100 0 0 1 500 240 L500 470" fill="none" stroke="'+p[2]+'" stroke-opacity=".55" stroke-width="1.6"/>'
    +'<path d="M330 470 L330 252 A70 70 0 0 1 470 252 L470 470" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="1.4"/>'
    +'<circle cx="400" cy="215" r="34" fill="none" stroke="'+p[2]+'" stroke-opacity=".6" stroke-width="1.4"/>'
    +'<circle cx="400" cy="215" r="5" fill="'+p[2]+'" fill-opacity=".75"/>'
    +'<circle cx="655" cy="92" r="88" fill="none" stroke="'+p[2]+'" stroke-opacity=".4"/>'
    +'<circle cx="655" cy="92" r="58" fill="none" stroke="'+p[2]+'" stroke-opacity=".3"/>'
    +'<path d="M-20 408 Q 200 340 420 392 T 830 362" fill="none" stroke="'+p[2]+'" stroke-opacity=".5" stroke-width="1.5"/>'
    +'<path d="M-20 438 Q 220 376 440 420 T 830 396" fill="none" stroke="#FFFFFF" stroke-opacity=".65" stroke-width="1.5"/>'
    +'<circle cx="128" cy="128" r="4.5" fill="'+p[2]+'" fill-opacity=".7"/>'
    +'<circle cx="168" cy="102" r="2.6" fill="'+p[2]+'" fill-opacity=".5"/>'
    +'<circle cx="96" cy="172" r="2.6" fill="#FFFFFF" fill-opacity=".8"/>'
    +'</svg>';
}
function renderGallerySection(){
  var slides=visibleGallerySlides();
  if(!slides.length) return '';
  if(state.galleryIndex>=slides.length) state.galleryIndex=slides.length-1;
  if(state.galleryIndex<0) state.galleryIndex=0;
  var settings=state.gallerySettings;
  var slidesHtml=slides.map(function(g,i){
    var svc=g.serviceId?svcById(g.serviceId):null;
    var active=i===state.galleryIndex;
    var isSample=g.sample||!g.image;
    var reserve=(svc&&svc.active)
      ? '<button class="btn btn-solid btn-sm" data-action="open-booking" data-service="'+esc(svc.id)+'"'
        +(active?'':' tabindex="-1"')+'>Reservar este tratamiento</button>'
      : '';
    return '<article class="gal-slide'+(active?' is-active':'')+'" role="group" aria-roledescription="diapositiva" '
      +'aria-label="'+(i+1)+' de '+slides.length+': '+esc(g.title)+'"'+(active?'':' aria-hidden="true"')+'>'
      +galleryArtFor(g.category,g.id)
      +(g.image?'<img src="'+esc(g.image)+'" alt="'+esc(g.alt||g.title)+'" loading="lazy" decoding="async" onerror="this.remove()">':'')
      +(isSample?'<span class="gal-sample-tag">Muestra editable</span>':'')
      +'<div class="gal-caption"><div class="gal-txt">'
      +'<p class="gal-cat">'+esc(g.category)+'</p><h3>'+esc(g.title)+'</h3></div>'
      +reserve+'</div></article>';
  }).join('');
  var controls='';
  if(slides.length>1){
    var dots=slides.map(function(g,i){
      return '<button type="button" class="gal-dot" data-action="gallery-dot" data-index="'+i+'" '
        +'aria-label="Ir a la diapositiva '+(i+1)+': '+esc(g.title)+'"'
        +(i===state.galleryIndex?' aria-current="true"':'')+'><i></i></button>';
    }).join('');
    controls='<button type="button" class="gal-arrow prev" data-action="gallery-prev" aria-label="Trabajo anterior">‹</button>'
      +'<button type="button" class="gal-arrow next" data-action="gallery-next" aria-label="Trabajo siguiente">›</button>'
      +'<div class="gal-controls"><div class="gal-dots">'+dots+'</div>'
      +'<p class="gal-counter" id="galCounter">'+(state.galleryIndex+1)+' <span>/ '+slides.length+'</span></p></div>';
  }
  return '<section class="block" id="trabajos"><div class="wrap">'
    +'<div class="sec-head"><p class="eyebrow">Galería del estudio</p><h2>'+esc(settings.title)+'</h2>'
    +'<p>Acabados, colores y detalles que inspiran tu próxima cita. Desliza o usa las flechas para verlos.</p></div>'
    +'<div class="gal-carousel" id="galleryCarousel" role="region" aria-roledescription="carrusel" '
    +'aria-label="'+esc(settings.title)+'" tabindex="0">'
    +'<div class="gal-viewport"><div class="gal-track" id="galTrack" style="--gal-i:'+state.galleryIndex+'">'
    +slidesHtml+'</div></div>'
    +controls
    +'<p class="sr-only" id="galLive" aria-live="polite"></p>'
    +'</div></div></section>';
}
/* Avance automático suave: se pausa con ratón encima, foco dentro,
   toque en curso, modal abierto, pestaña oculta o movimiento reducido */
var galleryTimer=null, galleryHover=false, galleryFocus=false, galleryTouch=false;
function galleryReducedMotion(){
  return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function updateGalleryDom(){
  var slides=visibleGallerySlides();
  var track=document.getElementById('galTrack');
  if(!track||!slides.length) return;
  if(state.galleryIndex>=slides.length) state.galleryIndex=slides.length-1;
  if(state.galleryIndex<0) state.galleryIndex=0;
  track.style.setProperty('--gal-i',state.galleryIndex);
  var slideEls=track.querySelectorAll('.gal-slide');
  Array.prototype.forEach.call(slideEls,function(el,i){
    var active=i===state.galleryIndex;
    el.classList.toggle('is-active',active);
    if(active) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden','true');
    var btn=el.querySelector('[data-action="open-booking"]');
    if(btn){ if(active) btn.removeAttribute('tabindex'); else btn.setAttribute('tabindex','-1'); }
  });
  var dots=document.querySelectorAll('.gal-dot');
  Array.prototype.forEach.call(dots,function(el,i){
    if(i===state.galleryIndex) el.setAttribute('aria-current','true');
    else el.removeAttribute('aria-current');
  });
  var counter=document.getElementById('galCounter');
  if(counter) counter.innerHTML=(state.galleryIndex+1)+' <span>/ '+slides.length+'</span>';
  var live=document.getElementById('galLive');
  if(live) live.textContent='Diapositiva '+(state.galleryIndex+1)+' de '+slides.length+': '+slides[state.galleryIndex].title;
}
function scheduleGalleryAutoplay(){
  clearTimeout(galleryTimer);
  galleryTimer=null;
  var slides=visibleGallerySlides();
  if(state.view!=='home'||slides.length<2||!state.gallerySettings.autoplay||galleryReducedMotion()) return;
  galleryTimer=setTimeout(function(){
    var modalOpen=!!document.querySelector('#modalRoot .modal');
    if(!galleryHover&&!galleryFocus&&!galleryTouch&&!document.hidden&&!modalOpen){
      state.galleryIndex=(state.galleryIndex+1)%visibleGallerySlides().length;
      updateGalleryDom();
    }
    scheduleGalleryAutoplay();
  },Math.max(2,+state.gallerySettings.interval||5)*1000);
}
function goGallerySlide(index){
  var slides=visibleGallerySlides();
  if(!slides.length) return;
  state.galleryIndex=((index%slides.length)+slides.length)%slides.length;
  updateGalleryDom();
  scheduleGalleryAutoplay();
}
function setupGalleryCarousel(){
  clearTimeout(galleryTimer);
  galleryTimer=null;
  galleryHover=false; galleryFocus=false; galleryTouch=false;
  var root=document.getElementById('galleryCarousel');
  if(!root) return;
  updateGalleryDom();
  root.addEventListener('mouseenter',function(){ galleryHover=true; });
  root.addEventListener('mouseover',function(){ galleryHover=true; });
  root.addEventListener('mouseleave',function(){ galleryHover=false; scheduleGalleryAutoplay(); });
  root.addEventListener('mouseout',function(ev){
    if(!root.contains(ev.relatedTarget)){ galleryHover=false; scheduleGalleryAutoplay(); }
  });
  root.addEventListener('focusin',function(){ galleryFocus=true; });
  root.addEventListener('focusout',function(ev){
    if(!root.contains(ev.relatedTarget)){ galleryFocus=false; scheduleGalleryAutoplay(); }
  });
  var touchX=null, touchY=null;
  root.addEventListener('touchstart',function(ev){
    galleryTouch=true;
    if(ev.touches&&ev.touches[0]){ touchX=ev.touches[0].clientX; touchY=ev.touches[0].clientY; }
  },{passive:true});
  root.addEventListener('touchend',function(ev){
    galleryTouch=false;
    if(touchX!==null&&ev.changedTouches&&ev.changedTouches[0]){
      var dx=ev.changedTouches[0].clientX-touchX;
      var dy=ev.changedTouches[0].clientY-touchY;
      if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){
        goGallerySlide(state.galleryIndex+(dx<0?1:-1));
      }
    }
    touchX=null; touchY=null;
    scheduleGalleryAutoplay();
  },{passive:true});
  scheduleGalleryAutoplay();
}
function renderHome(){
  var f=state.filter;
  var primaryCats=CATEGORIES.filter(function(c){return c!=='Nail Art'&&c!=='Extras';});
  var shownServices=state.services.filter(function(s){ return f==='Todas'||s.category===f; });
  var isCompFilter=(f==='Nail Art'||f==='Extras');
  var shownExtras=state.extras.filter(function(e){ return e.group===f; });
  var filters=['Todas'].concat(CATEGORIES).map(function(c){
    return '<button class="chip '+(f===c?'active':'')+'" data-action="filter" data-filter="'+esc(c)+'">'+esc(c)+'</button>';
  }).join('');

  var cartaBody='';
  if(isCompFilter){
    cartaBody = shownExtras.length
      ? '<div class="comp-grid">'+shownExtras.map(complementCard).join('')+'</div>'
        +'<p class="note">Los complementos se añaden a tu servicio principal durante la reserva.</p>'
      : '<p class="note">No hay complementos en esta categoría ahora mismo.</p>';
  }else{
    cartaBody = shownServices.length
      ? '<div class="grid">'+shownServices.map(serviceCard).join('')+'</div>'
      : '<p class="note">No hay servicios en esta categoría ahora mismo.</p>';
  }
  var compSection='';
  if(f==='Todas'){
    var nail=state.extras.filter(function(e){return e.group==='Nail Art';});
    var extras=state.extras.filter(function(e){return e.group==='Extras';});
    compSection='<section class="block" style="padding-top:8px"><div class="wrap">'
      +'<div class="sec-head left"><p class="eyebrow">Complementos</p><h2>Nail art y extras</h2>'
      +'<p>Pequeños detalles que se suman a tu manicura o pedicura. Elígelos al reservar y el total se calcula al instante.</p></div>'
      +(nail.length?'<p class="group-title center-lines">Nail Art</p><div class="comp-grid">'+nail.map(complementCard).join('')+'</div>':'')
      +(extras.length?'<p class="group-title center-lines">Extras</p><div class="comp-grid">'+extras.map(complementCard).join('')+'</div>':'')
      +'</div></section>';
  }

  var manicuraDesde=minPriceIn('Manicura');
  return ''
  +'<section class="hero">'
  +'<img class="hero-logo" src="data:image/png;base64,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53nSn/s1RLE3+TjLl6/X+TV1D/KF3rvbNiiu1+1cWfx+dHldt3X8b537drd9vtd2K37+I7BzRZIYlLrti4iIiIiISAqTwHpYYGFjLPizUfZYD+t4swoL93xchgVK78aCFjd3PP6SPW7GbjqKiIhUQoFUERERERERqcJirGfQStlyMXkP7RlspOLD2CjH+4D7GUB+OxERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERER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" alt="Natalia López Studio" width="1362" height="326" fetchpriority="high" decoding="async">'
  +'<p class="eyebrow">Manicura · Pedicura · Belleza</p>'
  +'<h1>El arte de la pausa,<br><em>en la punta de tus dedos.</em></h1>'
  +'<p class="lead">Manicura rusa, pedicura estética, nail art, pestañas, cejas, labios y tratamientos corporales, siempre con cita previa. Elige tratamiento, día y hora: precios y duraciones, a la vista.</p>'
  +'<div class="hero-cta"><button class="btn btn-solid" data-action="open-booking">Reservar cita</button>'
  +'<a class="btn btn-ghost" href="#carta">Ver servicios y precios</a></div>'
  +'<div class="hero-meta">'
  +(manicuraDesde!==null
    ? '<div><div class="num">desde '+fmtPrice(manicuraDesde)+'</div><div class="lab">Manicura rusa</div></div>'
    : '<div><div class="num">'+state.services.filter(function(s){return s.active;}).length+'</div><div class="lab">Tratamientos</div></div>')
  +'<div><div class="num">'+esc(shortSchedule())+'</div><div class="lab">Con cita previa</div></div>'
  +'<div><div class="num">3 pasos</div><div class="lab">Reserva en línea</div></div>'
  +'</div></section>'

  +'<section class="block" style="padding-top:26px"><div class="wrap"><div class="trust-strip">'
  +'<article class="trust-item"><div class="n">01</div><h3>Atención con cita</h3><p>Reserva tu hora en línea y llega sin esperas: tu tiempo en el estudio es solo para ti.</p></article>'
  +'<article class="trust-item"><div class="n">02</div><h3>Técnica rusa</h3><p>Limpieza profunda de la cutícula y estructura cuidada para un acabado limpio y duradero.</p></article>'
  +'<article class="trust-item"><div class="n">03</div><h3>Carta clara</h3><p>Precios y duraciones a la vista, con los complementos de nail art y extras para personalizar tu sesión.</p></article>'
  +'</div></div></section>'

  +renderGallerySection()

  +'<section class="block band-carta" id="carta"><div class="wrap">'
  +'<div class="sec-head left"><p class="eyebrow">Carta del estudio</p><h2>Servicios y precios</h2>'
  +'<p>Elige una categoría o explora la carta completa. Los precios marcados con «desde» pueden variar según el estado de la uña y el diseño elegido.</p></div>'
  +'<div class="filters" role="group" aria-label="Filtrar por categoría">'+filters+'</div>'
  +cartaBody
  +'</div></section>'
  +compSection

  +'<section class="block band-philo"><div class="wrap"><div class="split">'
  +'<div><p class="eyebrow">Filosofía</p><h2>Un ritual de belleza, <em>pensado para respirar</em></h2>'
  +'<p class="lead">Cada servicio sigue el mismo cuidado: retirada delicada del producto anterior, limpieza profunda de la cutícula, estructura y esmaltado precisos, y un acabado con hidratación.</p>'
  +'<p class="pull-quote">Sin prisas, con el detalle como firma.</p>'
  +'<div class="mini-row">'
  +'<div class="mini"><div class="t">Calma</div><div class="d">Tu cita, sin esperas</div></div>'
  +'<div class="mini"><div class="t">Precisión</div><div class="d">Cutícula y estructura</div></div>'
  +'<div class="mini"><div class="t">Durabilidad</div><div class="d">Acabado que aguanta</div></div>'
  +'</div></div>'
  +'<div class="mosaic" aria-hidden="true">'
  +'<div class="cell" style="background:linear-gradient(150deg,#F3E9D2,#E0C896)"><span>Manicura</span></div>'
  +'<div class="cell" style="background:linear-gradient(150deg,#EDEFE3,#C9D1B4)"><span>Pedicura</span></div>'
  +'<div class="cell wide" style="background:linear-gradient(150deg,#F6E7E1,#E2BCA9)"><span>Nail Art · Labios · Cejas</span></div>'
  +'</div></div></div></section>'

  +'<section class="block" style="padding-top:6px"><div class="wrap">'
  +'<div class="sec-head"><p class="eyebrow">Cómo reservar</p><h2>Tu cita en tres pasos</h2></div>'
  +'<div class="steps">'
  +'<article class="step-item"><div class="n">1</div><h3>Elige tratamiento</h3><p>Selecciona tu servicio y añade complementos de nail art o extras si lo deseas.</p></article>'
  +'<article class="step-item"><div class="n">2</div><h3>Fecha y hora</h3><p>Consulta los huecos disponibles de los próximos 14 días, agrupados en mañana y tarde.</p></article>'
  +'<article class="step-item"><div class="n">3</div><h3>Confirma tu cita</h3><p>Elige primero tratamiento, día y hora; al confirmar te pediremos identificarte con tu nombre, teléfono y correo. Si quieres, podrás activar los recordatorios de tu cita.</p></article>'
  +'</div></div></section>'

  +renderInstallSection()

  +'<section class="block" style="padding-top:6px"><div class="wrap"><div class="cta">'
  +'<p class="eyebrow">Reserva tu momento</p>'
  +'<h2>Haz de la belleza una pausa que merezca la pena</h2>'
  +'<button class="btn btn-solid" data-action="open-booking">Reservar cita</button>'
  +'<p class="cta-meta">'+esc(shortSchedule())+' · Con cita previa</p>'
  +'</div></div></section>'

  +'<section class="block band-info"><div class="wrap"><div class="info-grid">'
  +'<article class="info-item"><h3>El estudio</h3><p>Natalia López Studio: manicura y pedicura de autor, nail art, pestañas, labios, cejas y tratamientos corporales, siempre con cita previa.</p></article>'
  +'<article class="info-item"><h3>Horario</h3><p>'+esc(scheduleText())+'.</p><p style="margin-top:8px">Las reservas en línea muestran los huecos reales según la duración de tu servicio.</p></article>'
  +'<article class="info-item"><h3>Tu reserva</h3><p>Con tu cuenta consultas, reprogramas o cancelas tus citas y decides si quieres recibir recordatorios.</p><p style="margin-top:16px"><button class="btn btn-ghost btn-sm" data-action="nav" data-view="citas">Ver mis citas</button></p></article>'
  +'</div></div></section>';
}

/* ---------- Vista Mis citas ---------- */
/* Estado del aviso de retraso tal como lo ve la clienta en su cita */
function clientLateBoxHtml(b,n){
  var visto=n.estado==='resuelto'
    ? 'El estudio ya lo ha visto y lo tiene en cuenta.'
    : n.estado==='leido'
      ? 'El estudio ya lo ha leído.'
      : 'Ha quedado registrado en el panel del estudio.';
  return '<div class="late-box" role="status">'
    +'<strong>Aviso de retraso enviado · '+esc(lateLabel(n.delayMin,n.plus))+'</strong>'
    +'<p>Llegada prevista a las <strong>'+esc(lateEtaTime(b.date,b.time,n.delayMin))+'</strong>'
    +' (tu cita es a las '+esc(b.time)+') · enviado '+esc(fmtSentAt(n.updatedAt))+'.</p>'
    +(n.message?'<p class="late-msg">«'+esc(n.message)+'»</p>':'')
    +'<p>'+visto+' Si cambia tu retraso, actualiza el aviso; si al final llegas a tu hora, retíralo.</p>'
    +'</div>';
}
function bookingCard(b, dim){
  var d=parseIso(b.date);
  var pill=b.status==='confirmada'?'<span class="pill pill-ok">Confirmada</span>':b.status==='completada'?'<span class="pill pill-done">Completada</span>':'<span class="pill pill-off">Cancelada</span>';
  var extrasLine=b.extraNames&&b.extraNames.length?'<p class="extras-line">Complementos: '+esc(b.extraNames.join(' · '))+'</p>':'';
  var user=currentUser();
  var notice=b.status==='confirmada'?activeLateNotice(b.id):null;
  var lateBox=notice?clientLateBoxHtml(b,notice):'';
  var actions='';
  if(b.status==='confirmada'){
    if(state.cancelTarget===b.id){
      actions='<div class="confirm-line"><span>¿Cancelar esta cita? Al confirmar, el hueco quedará libre.</span>'
        +policyNoticeHtml('in-confirm')
        +'<button class="btn btn-solid btn-sm" data-action="cancel-yes" data-id="'+esc(b.id)+'">Sí, cancelar</button>'
        +'<button class="btn btn-ghost btn-sm" data-action="cancel-no">No</button></div>';
    }else if(state.lateWithdrawTarget===b.id){
      actions='<div class="confirm-line"><span>¿Retirar el aviso de retraso? Entenderemos que llegas a tu hora ('+esc(b.time)+').</span>'
        +'<button class="btn btn-solid btn-sm" data-action="late-withdraw-yes" data-id="'+esc(b.id)+'">Sí, ya llego a mi hora</button>'
        +'<button class="btn btn-ghost btn-sm" data-action="late-withdraw-no">No, mantén el aviso</button></div>';
    }else{
      var lateBtn=notice
        ? '<button class="btn btn-late btn-sm" data-action="late-open" data-id="'+esc(b.id)+'">Actualizar aviso de retraso</button>'
          +'<button class="link-btn" data-action="late-withdraw-ask" data-id="'+esc(b.id)+'">Ya llego a mi hora</button>'
        : (canSendLateNotice(b,user)
          ? '<button class="btn btn-late btn-sm" data-action="late-open" data-id="'+esc(b.id)+'">Voy a llegar tarde</button>'
          : '');
      var changeable=canChangeBooking(b);
      actions='<div class="booking-actions">'+lateBtn
        +(changeable
          ? '<button class="btn btn-ghost btn-sm" data-action="resched" data-id="'+esc(b.id)+'">Reprogramar</button>'
            +'<button class="link-btn danger" data-action="cancel-ask" data-id="'+esc(b.id)+'">Cancelar cita</button>'
          : '<span class="policy-blocked">'+esc(policyBlockedText(b))+'</span>')
        +'</div>';
    }
  }else{
    actions='<div class="booking-actions"><button class="link-btn danger" data-action="delete-booking" data-id="'+esc(b.id)+'">Eliminar del historial</button></div>';
  }
  return '<article class="booking-card'+(dim?' dim':'')+'">'
    +'<div class="date-block"><span class="d">'+d.getDate()+'</span><span class="m">'+MESES_CORTOS[d.getMonth()]+' · '+DAYS_CORTOS[d.getDay()]+'</span></div>'
    +'<div class="main"><h3>'+esc(b.serviceName)+pill+'</h3>'
    +'<p class="meta">'+esc(longDate(b.date))+' · '+esc(b.time)+' · '+fmtDur(bookingDuration(b))+' · Natalia López Studio</p>'
    +extrasLine
    +'<p class="meta">Código '+esc(b.id)+' · '+(b.desde?'desde ':'')+'<span class="gold" style="font-weight:600">'+fmtPrice(b.total)+'</span> · '+esc(b.nombre)+'</p>'
    +clientRemindersLine(b)
    +lateBox
    +(b.status==='confirmada'&&apptDateTime(b).getTime()>Date.now()?calendarActionsHtml(b,true):'')
    +actions+'</div></article>';
}
/* Vista de la clienta: solo el estado del permiso, sin detalle de envíos */
function clientRemindersLine(b){
  if(b.status!=='confirmada') return '';
  var user=currentUser();
  return (user&&remindersAllowed(user))
    ? '<p class="rem-mini">Recordatorios activados</p>' : '';
}
/* Vista interna de administración: programación detallada */
function bookingRemindersLine(b){
  if(b.status!=='confirmada') return '';
  var rems=bookingReminders(b.id).filter(function(r){return r.estado!=='cancelado';});
  if(!rems.length) return '<p class="rem-mini">Sin recordatorios programados para esta cita.</p>';
  var parts=rems.map(function(r){
    var mark=r.estado==='mostrado'?' ✓ mostrado':r.estado==='error'?' · error':'';
    return remLabel(r.offsetH)+' ('+fmtDateTime(r.sendAt)+')'+mark;
  });
  return '<p class="rem-mini">Recordatorios: '+esc(parts.join(' · '))+'</p>';
}
function renderCitas(){
  var user=currentUser();
  if(!user){
    return '<div class="view-head"><p class="eyebrow">Área de cliente</p><h1>Mis citas</h1>'
      +'<p>Identifícate para ver y gestionar tus citas. Solo tú puedes ver tus reservas.</p></div>'
      +'<section class="block" style="padding-top:18px"><div class="wrap" style="max-width:820px">'
      +'<div class="gate-card"><h3>Tu cuenta del estudio</h3>'
      +'<p>Puedes elegir tratamiento, día y hora sin cuenta; para confirmar la reserva y consultar tus citas necesitamos tu nombre, número de teléfono y correo electrónico. '
      +'Con tu permiso, también podrás activar los recordatorios de tus citas.</p>'
      +'<div class="gate-actions"><button class="btn btn-solid" data-action="open-auth" data-mode="registro">Crear mi cuenta</button>'
      +'<button class="btn btn-ghost" data-action="open-auth" data-mode="login">Ya tengo cuenta</button></div>'
      +'</div></div></section>';
  }
  var mine=ownBookings(user);
  var sorted=mine.slice().sort(function(a,b){
    return (a.date+a.time).localeCompare(b.date+b.time);
  });
  var now=new Date(), todayIso=isoOf(now);
  var upcoming=sorted.filter(function(b){return b.status==='confirmada'&&b.date>=todayIso;});
  var history=sorted.filter(function(b){return !(b.status==='confirmada'&&b.date>=todayIso);}).reverse();
  var body='';
  if(!mine.length){
    body='<div class="empty"><div class="ic"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div>'
      +'<h3>Aún no tienes citas, '+esc(firstName(user.nombre))+'</h3><p>Cuando reserves tu primer tratamiento, aparecerá aquí para que puedas consultarlo, reprogramarlo o cancelarlo.</p>'
      +'<button class="btn btn-solid" data-action="open-booking">Reservar cita</button></div>';
  }else{
    if(upcoming.length) body+='<p class="group-title">Próximas ('+upcoming.length+')</p>'+upcoming.map(function(b){return bookingCard(b,false);}).join('');
    else body+='<div class="empty"><h3>Sin citas próximas</h3><p>No tienes ninguna cita confirmada en camino.</p><button class="btn btn-solid" data-action="open-booking">Reservar cita</button></div>';
    if(history.length) body+='<p class="group-title">Historial ('+history.length+')</p>'+history.map(function(b){return bookingCard(b,true);}).join('');
  }
  return '<div class="view-head"><p class="eyebrow">Área de cliente</p><h1>Mis citas</h1>'
    +'<p>Hola, '+esc(firstName(user.nombre))+'. Estas son tus reservas en Natalia López Studio. '
    +esc(policyText())+' Y si un día vas a llegar tarde, avísanos desde tu cita para que lo tengamos en cuenta.</p></div>'
    +'<section class="block" style="padding-top:18px"><div class="wrap" style="max-width:820px">'+body
    +installStripHtml()+'</div></section>';
}

/* ---------- Mi cuenta: perfil y preferencias de recordatorios ---------- */
function switchRow(key,title,sub,on){
  return '<div class="switch-row"><div class="txt"><strong>'+esc(title)+'</strong><span>'+esc(sub)+'</span></div>'
    +'<button type="button" class="switch" role="switch" aria-checked="'+(!!on)+'" data-action="pref-toggle" data-pref="'+key+'" aria-label="'+esc(title)+'"></button></div>';
}
function renderCuenta(){
  var user=currentUser();
  if(!user) return renderCitas();
  var prefs=normalizePrefs(user.prefs,user.consent);
  return '<div class="view-head"><p class="eyebrow">Mi cuenta</p><h1>Tu perfil</h1>'
    +'<p>Tus datos de contacto y tus preferencias de avisos.</p></div>'
    +'<section class="block" style="padding-top:18px"><div class="wrap" style="max-width:980px">'
    +'<div class="account-head"><div class="avatar" aria-hidden="true">'+esc((firstName(user.nombre)||'N').charAt(0).toUpperCase())+'</div>'
    +'<div class="who"><h2>'+esc(user.nombre)+'</h2><p>'+esc(fmtPhone(user.telefono))+' · '+esc(user.email)+'</p></div>'
    +'<button class="btn btn-ghost btn-sm" data-action="nav" data-view="citas">Ver mis citas</button>'
    +'<button class="btn btn-ghost btn-sm" data-action="client-logout">Cerrar sesión</button></div>'
    +(state.profileMsg?'<p class="hint" style="margin-bottom:18px" role="status">'+esc(state.profileMsg)+'</p>':'')
    +(state.profileError?'<p class="form-error" style="margin:0 0 18px" role="alert">'+esc(state.profileError)+'</p>':'')
    +'<div class="profile-grid">'
    +'<section class="admin-block" style="margin-bottom:0"><div class="head"><h3>Datos de contacto</h3></div>'
    +'<div class="field" style="margin-top:0"><label for="pfName">Nombre completo</label><input id="pfName" aria-label="Nombre completo" autocomplete="name" value="'+esc(user.nombre)+'"></div>'
    +'<div class="field"><label for="pfPhone">Número de teléfono</label><input id="pfPhone" aria-label="Número de teléfono" type="tel" autocomplete="tel" inputmode="tel" value="'+esc(fmtPhone(user.telefono))+'"></div>'
    +'<div class="field"><label for="pfEmail">Correo electrónico</label><input id="pfEmail" aria-label="Correo electrónico" type="email" autocomplete="email" inputmode="email" value="'+esc(user.email)+'">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Es tu usuario para iniciar sesión.'
    +(isReal()&&state.reminderEmailConfigured?' Si lo cambias, tus recordatorios por correo irán a la nueva dirección.':'')
    +'</p></div>'
    +'<p style="margin-top:18px"><button class="btn btn-solid btn-sm" data-action="profile-save">Guardar datos</button></p>'
    +'<div class="field" style="margin-top:26px"><label for="pfPassNow">Contraseña actual</label>'
    +'<div class="pw-wrap"><input id="pfPassNow" type="password" autocomplete="current-password" placeholder="Tu contraseña actual">'
    +'<button type="button" class="pw-toggle" data-action="pw-toggle" data-target="pfPassNow">Mostrar</button></div></div>'
    +'<div class="field"><label for="pfPassNew">Nueva contraseña</label>'
    +'<div class="pw-wrap"><input id="pfPassNew" type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres">'
    +'<button type="button" class="pw-toggle" data-action="pw-toggle" data-target="pfPassNew">Mostrar</button></div></div>'
    +'<p style="margin-top:16px"><button class="btn btn-ghost btn-sm" data-action="profile-password">Cambiar contraseña</button></p>'
    +'</section>'
    +'<section class="admin-block" style="margin-bottom:0"><div class="head"><h3>Recordatorios de cita</h3></div>'
    +switchRow('recordatorios','Recibir recordatorios de mis citas','Te avisaremos de tus citas para que no se te pasen. Solo avisos de tus citas, nunca publicidad.',prefs.recordatorios)
    +'<div class="demo-note">'+esc(reminderChannelNote(user.email))+'</div>'
    +'</section></div>'
    +deleteAccountHtml()
    +installCardHtml()
    +'</div></section>';
}

/* ---------- Backoffice: pestañas, agenda y gestión ---------- */
function renderKeepScroll(){
  var y=window.scrollY||window.pageYOffset||0;
  render();
  window.scrollTo(0,y);
}
function statusLabel(s){ return s==='confirmada'?'Confirmada':s==='completada'?'Completada':'Cancelada'; }
function statusPill(s){
  var cls=s==='confirmada'?'pill-ok':s==='completada'?'pill-done':'pill-off';
  return '<span class="pill '+cls+'">'+statusLabel(s)+'</span>';
}
function bookingEnd(b){ return toTime(toMin(b.time)+bookingDuration(b)); }
function sortedBookings(list){
  return list.slice().sort(function(a,b){ return (a.date+a.time).localeCompare(b.date+b.time); });
}
function addDaysIso(iso,n){ var d=parseIso(iso); d.setDate(d.getDate()+n); return isoOf(d); }
function mondayIso(iso){
  var d=parseIso(iso), diff=(d.getDay()+6)%7;
  d.setDate(d.getDate()-diff);
  return isoOf(d);
}
function isOpenDay(iso){ return state.avail.days.indexOf(parseIso(iso).getDay())!==-1; }
/* Día realmente reservable: abierto entre semana y sin cierre de vacaciones/festivo */
function isBookableDay(iso){ return isOpenDay(iso)&&!closureFor(iso); }
/* Intervalos ocupados: confirmadas y completadas bloquean; canceladas liberan */
function busyIntervals(iso,excludeId){
  return state.bookings.filter(function(b){
    return b.status!=='cancelada'&&b.date===iso&&b.id!==excludeId;
  }).concat(normalizeHolds(state.holds).filter(function(h){
    return h.date===iso&&h.id!==excludeId;
  })).map(function(b){
    var s=toMin(b.time);
    return {start:s,end:s+bookingDuration(b),booking:b};
  }).sort(function(a,b){return a.start-b.start;});
}
function freeGaps(iso){
  if(!isBookableDay(iso)) return [];
  var open=toMin(state.avail.open), close=toMin(state.avail.close), gaps=[], cursor=open;
  busyIntervals(iso,null).forEach(function(iv){
    var s=Math.max(iv.start,open), e=Math.min(iv.end,close);
    if(s>cursor) gaps.push({start:cursor,end:s});
    if(e>cursor) cursor=e;
  });
  if(cursor<close) gaps.push({start:cursor,end:close});
  return gaps.filter(function(g){return g.end-g.start>=15;});
}
/* Inicios asignables por el admin (sin la antelación que se exige al público) */
function adminStarts(iso,durationMin,excludeId){
  if(!iso||!isBookableDay(iso)||!(durationMin>0)) return [];
  var open=toMin(state.avail.open), close=toMin(state.avail.close), slot=+state.avail.slot||45;
  var busy=busyIntervals(iso,excludeId), out=[];
  for(var cur=open; cur+durationMin<=close; cur+=slot){
    var clash=busy.some(function(iv){ return cur<iv.end&&cur+durationMin>iv.start; });
    if(!clash) out.push(toTime(cur));
  }
  return out;
}
function findOverlap(iso,startMin,durationMin,excludeId){
  var hit=null;
  busyIntervals(iso,excludeId).forEach(function(iv){
    if(!hit&&startMin<iv.end&&startMin+durationMin>iv.start) hit=iv.booking;
  });
  return hit;
}

var ADMIN_TABS=[
  ['resumen','Resumen'],['agenda','Agenda'],['estadisticas','Estadísticas'],['notificaciones','Notificaciones'],
  ['recordatorios','Recordatorios'],['servicios','Servicios'],['galeria','Galería'],
  ['usuarias','Usuarias'],['complementos','Complementos'],['horario','Horario']
];

/* Línea de cobro en la Agenda (solo administración): venta, pendiente,
   cortesía o importe asignado que aún no cuenta como venta. */
function cobroLineHtml(b){
  if(isVenta(b)){
    return '<p class="meta cobro-line"><strong>Cobrado '+fmtMoney(b.cobrado)+'</strong>'
      +(b.cobrado===0?' <span class="pill pill-cortesia">Cortesía</span>':'')
      +' · previsto '+fmtMoney(b.total)+' · '+esc(cobroDiffText(b))
      +(b.cobradoAt?' · asignado el '+esc(fmtDateTime(b.cobradoAt)):'')+'</p>';
  }
  if(isPendienteCobro(b)){
    return '<p class="meta"><span class="pill pill-cobro-pend">Cobro pendiente de asignar</span> '
      +'Previsto '+fmtMoney(b.total)+': asígnalo para que cuente como venta en Estadísticas.</p>';
  }
  if(hasCobro(b)&&b.status==='cancelada'){
    return '<p class="meta">Importe asignado '+fmtMoney(b.cobrado)
      +' · no cuenta como venta porque la cita está cancelada.</p>';
  }
  if(hasCobro(b)){
    return '<p class="meta">Importe asignado '+fmtMoney(b.cobrado)
      +' · contará como venta cuando la cita se complete.</p>';
  }
  return '';
}
function agendaItemHtml(b,showDate){
  var confirm=state.agendaConfirm;
  var actions='';
  if(confirm&&confirm.id===b.id){
    var isCancel=confirm.type==='cancel';
    actions='<div class="confirm-line"><span>'+(isCancel?'¿Cancelar esta cita? El hueco quedará libre.':'¿Eliminar esta cita de forma definitiva?')+'</span>'
      +'<button class="btn btn-solid btn-sm" data-action="'+(isCancel?'agenda-cancel-yes':'agenda-delete-yes')+'" data-id="'+esc(b.id)+'">'+(isCancel?'Sí, cancelar':'Sí, eliminar')+'</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="agenda-confirm-no">No</button></div>';
  }else{
    actions='<div class="agenda-actions">'
      +'<button class="btn btn-solid btn-sm" data-action="agenda-edit" data-id="'+esc(b.id)+'">Editar / reasignar</button>'
      +(b.status!=='confirmada'?'<button class="btn btn-ghost btn-sm" data-action="agenda-set-status" data-status="confirmada" data-id="'+esc(b.id)+'">Confirmar</button>':'')
      +(b.status==='confirmada'?'<button class="btn btn-ghost btn-sm" data-action="agenda-complete" data-id="'+esc(b.id)+'">Completar y cobrar</button>':'')
      +(b.status==='completada'
        ? '<button class="btn '+(hasCobro(b)?'btn-ghost':'btn-solid')+' btn-sm" data-action="cobro-open" data-mode="'+(hasCobro(b)?'edit':'assign')+'" data-id="'+esc(b.id)+'">'
          +(hasCobro(b)?'Editar cobro':'Asignar cobro')+'</button>' : '')
      +(b.status!=='cancelada'?'<button class="link-btn danger" data-action="agenda-cancel-ask" data-id="'+esc(b.id)+'">Cancelar</button>':'')
      +'<button class="link-btn danger" data-action="agenda-delete-ask" data-id="'+esc(b.id)+'">Eliminar</button>'
      +'</div>';
  }
  var extras=b.extraNames&&b.extraNames.length?' · '+esc(b.extraNames.join(' · ')):'';
  var origen=b.origen==='admin'?'Asignada por administración':'Reservada en línea';
  var notice=b.status==='confirmada'?activeLateNotice(b.id):null;
  var lateDetail=notice
    ? '<div class="agenda-late"><strong>Llega tarde '+esc(lateLabel(notice.delayMin,notice.plus))
      +' · llegada prevista a las '+esc(lateEtaTime(b.date,b.time,notice.delayMin))+'</strong>'
      +'<p>Avisó '+esc(fmtSentAt(notice.updatedAt))+' · notificación '
      +esc(notice.estado==='resuelto'?'resuelta':notice.estado==='leido'?'leída':'sin leer')+'.</p>'
      +(notice.message?'<p class="late-msg">«'+esc(notice.message)+'»</p>':'')
      +'<div class="agenda-actions">'
      +(notice.sinLeer?'<button class="btn btn-solid btn-sm" data-action="notif-read" data-id="'+esc(notice.id)+'">Marcar leída</button>':'')
      +(notice.estado!=='resuelto'?'<button class="btn btn-ghost btn-sm" data-action="notif-resolve" data-id="'+esc(notice.id)+'">Marcar resuelta</button>':'')
      +'</div></div>'
    : '';
  return '<article class="agenda-item'+(b.status==='cancelada'?' is-cancelada':'')
    +(state.highlightBookingId===b.id?' is-highlight':'')+'" id="agenda-booking-'+esc(b.id)+'">'
    +'<div class="agenda-time"><strong>'+esc(b.time)+'</strong><span>– '+esc(bookingEnd(b))+'</span><span>'+fmtDur(bookingDuration(b))+'</span></div>'
    +'<div class="agenda-main">'
    +'<div class="agenda-title-row"><h4>'+esc(b.nombre)+'</h4>'+statusPill(b.status)
    +(notice?'<span class="pill pill-late">Llega tarde '+esc(lateLabel(notice.delayMin,notice.plus))+'</span>':'')
    +'<span class="agenda-code">'+esc(b.id)+'</span></div>'
    +'<p class="meta">'+(showDate?esc(longDate(b.date))+' · ':'')+esc(b.serviceName)+extras+'</p>'
    +'<p class="meta">'+(b.telefono?'<a href="tel:'+esc(b.telefono.replace(/[^+\d]/g,''))+'">'+esc(fmtPhone(b.telefono))+'</a> · ':'')
    +(b.email?'<a href="mailto:'+esc(b.email)+'">'+esc(b.email)+'</a> · ':'<span style="color:var(--danger)">Sin correo · </span>')
    +'<span class="total">'+(b.desde?'desde ':'')+fmtPrice(b.total)+'</span> previsto · '+origen
    +(b.userId?' · Cuenta vinculada':' · Sin cuenta vinculada')+'</p>'
    +cobroLineHtml(b)
    +bookingRemindersLine(b)
    +lateDetail
    +(b.notas?'<p class="agenda-notes">'+esc(b.notas)+'</p>':'')
    +actions
    +'</div></article>';
}
function gapHtml(iso,gap){
  return '<button type="button" class="gap-slot" data-action="agenda-gap" data-date="'+iso+'" data-time="'+toTime(gap.start)+'" '
    +'aria-label="Asignar cita el '+esc(longDate(iso))+' a las '+toTime(gap.start)+'">'
    +'<span class="gap-time">'+toTime(gap.start)+'</span>'
    +'<span class="gap-lab">Hueco libre hasta las '+toTime(gap.end)
    +'<small>'+fmtDur(gap.end-gap.start)+' disponibles · pulsa para asignar una cita</small></span>'
    +'<span class="gap-plus" aria-hidden="true">+</span></button>';
}
function agendaMatches(b){
  if(state.agendaStatus!=='todas'&&b.status!==state.agendaStatus) return false;
  var q=state.agendaQuery.trim().toLowerCase();
  if(!q) return true;
  var hay=(b.nombre+' '+b.telefono+' '+(b.email||'')+' '+b.serviceName+' '+b.id+' '+statusLabel(b.status)
    +(activeLateNotice(b.id)?' llega tarde retraso aviso':'')).toLowerCase();
  return hay.indexOf(q)!==-1;
}
function agendaResultsHtml(){
  var q=state.agendaQuery.trim();
  if(q){
    var found=sortedBookings(state.bookings.filter(agendaMatches));
    var head='<div class="agenda-day-head"><h4>Resultados de la búsqueda</h4><span>'
      +found.length+' cita'+(found.length===1?'':'s')+' para «'+esc(q)+'» en toda la agenda</span>'
      +'<button class="link-btn" data-action="agenda-clear-search">Limpiar búsqueda</button></div>';
    if(!found.length) return head+'<div class="agenda-empty"><h4>Sin resultados</h4>'
      +'<p>Ninguna cita coincide con esa búsqueda.</p></div>';
    return head+'<div class="agenda-list">'+found.map(function(b){return agendaItemHtml(b,true);}).join('')+'</div>';
  }
  if(state.agendaView==='semana'){
    var mon=mondayIso(state.agendaDate), todayIso=isoOf(new Date());
    var cols='';
    for(var i=0;i<7;i++){
      var iso=addDaysIso(mon,i), d=parseIso(iso), closure=closureFor(iso), open=isBookableDay(iso);
      var dayBookings=sortedBookings(state.bookings.filter(function(b){
        return b.date===iso&&agendaMatches(b);
      }));
      var chips=dayBookings.map(function(b){
        var chipNotice=b.status==='confirmada'?activeLateNotice(b.id):null;
        return '<button type="button" class="week-chip'+(b.status!=='confirmada'?' is-'+b.status:'')
          +(chipNotice?' is-late':'')+(state.highlightBookingId===b.id?' is-highlight':'')
          +'" data-action="agenda-edit" data-id="'+esc(b.id)+'">'
          +'<strong>'+esc(b.time)+' · '+esc(b.nombre)+'</strong>'
          +'<span>'+esc(b.serviceName)+' · hasta las '+esc(bookingEnd(b))+'</span>'
          +(chipNotice?'<span class="late-line">Llega tarde '+esc(lateLabel(chipNotice.delayMin,chipNotice.plus))
            +' · prevista '+esc(lateEtaTime(b.date,b.time,chipNotice.delayMin))+'</span>':'')
          +'</button>';
      }).join('');
      var gaps=open?freeGaps(iso):[];
      var freeText=closure?'<span class="week-closure">Cerrado · '+esc(closureLabel(closure))+'</span>'
        :!open?'<span class="week-free">Cerrado</span>'
        :gaps.length?'<span class="week-free">'+gaps.length+' hueco'+(gaps.length===1?'':'s')+' libre'+(gaps.length===1?'':'s')+'</span>'
        :'<span class="week-free">Completo</span>';
      cols+='<div class="week-day'+(iso===todayIso?' is-today':'')+(open?'':' is-closed')+'">'
        +'<button type="button" class="week-head" data-action="agenda-goto-day" data-date="'+iso+'" aria-label="Ver el '+esc(longDate(iso))+'">'
        +'<span class="dw">'+DAYS_LARGOS[d.getDay()]+(iso===todayIso?' · Hoy':'')+'</span>'
        +'<span class="dn">'+d.getDate()+' '+MESES_CORTOS[d.getMonth()]+'</span></button>'
        +chips+freeText
        +(open?'<button type="button" class="week-assign" data-action="agenda-new" data-date="'+iso+'">+ Asignar cita</button>':'')
        +'</div>';
    }
    return '<div class="week-grid">'+cols+'</div>';
  }
  /* Vista de día: citas y huecos libres en orden cronológico */
  var iso2=state.agendaDate, closure2=closureFor(iso2), open2=isBookableDay(iso2);
  var dayList=sortedBookings(state.bookings.filter(function(b){return b.date===iso2&&agendaMatches(b);}));
  var entries=dayList.map(function(b){return {start:toMin(b.time),html:agendaItemHtml(b,false)};});
  if(open2&&state.agendaStatus==='todas'){
    freeGaps(iso2).forEach(function(g){ entries.push({start:g.start,html:gapHtml(iso2,g)}); });
  }
  entries.sort(function(a,b){return a.start-b.start;});
  var confirmed=dayList.filter(function(b){return b.status==='confirmada';}).length;
  var head2='<div class="agenda-day-head"><h4>'+esc(longDate(iso2))+'</h4><span>'
    +(open2?esc(state.avail.open)+' – '+esc(state.avail.close)
      :closure2?'Cerrado · '+esc(closureLabel(closure2)):'Estudio cerrado este día')
    +' · '+confirmed+' cita'+(confirmed===1?'':'s')+' confirmada'+(confirmed===1?'':'s')+'</span></div>'
    +(closure2?'<div class="closure-banner"><strong>Estudio cerrado</strong><span>'
      +esc(closureRangeText(closure2))+' · '+esc(closureLabel(closure2))
      +'. No se ofrecen huecos ni se pueden asignar citas nuevas este día.'
      +(confirmed?' Quedan '+confirmed+' cita'+(confirmed===1?'':'s')+' confirmada'+(confirmed===1?'':'s')+' dentro del cierre: reasígnala'+(confirmed===1?'':'s')+' o cancélala'+(confirmed===1?'':'s')+' cuando decidas.':'')
      +'</span></div>':'');
  if(!entries.length){
    return head2+'<div class="agenda-empty"><h4>'+(open2?'Día libre':closure2?'Cerrado · '+esc(closure2.reason):'Sin citas')+'</h4>'
      +'<p>'+(open2?'No hay citas este día. Asigna la primera desde aquí.'
        :closure2?'Cierre por '+esc(closureLabel(closure2).toLowerCase())+' ('+esc(closureRangeText(closure2))+'). Los huecos volverán al eliminar o acortar el cierre en Horario.'
        :'El estudio cierra este día y no hay citas guardadas.')+'</p>'
      +(open2?'<button class="btn btn-solid btn-sm" data-action="agenda-new" data-date="'+iso2+'">Nueva cita</button>':'')
      +'</div>';
  }
  return head2+'<div class="agenda-list">'+entries.map(function(e){return e.html;}).join('')+'</div>';
}
function renderAgendaPanel(){
  var isWeek=state.agendaView==='semana';
  var title,sub;
  if(isWeek){
    var mon=mondayIso(state.agendaDate), sun=addDaysIso(mon,6);
    var dm=parseIso(mon), ds=parseIso(sun);
    title='Semana del '+dm.getDate()+' de '+MESES[dm.getMonth()];
    sub='Del '+dm.getDate()+' de '+MESES[dm.getMonth()]+' al '+ds.getDate()+' de '+MESES[ds.getMonth()]+' · pulsa un día para ver su detalle';
  }else{
    title=longDate(state.agendaDate);
    var dayClosure=closureFor(state.agendaDate);
    sub=dayClosure
      ?'Cerrado · '+closureLabel(dayClosure)+' ('+closureRangeText(dayClosure)+')'
      :isOpenDay(state.agendaDate)
      ?'Horario '+state.avail.open+' – '+state.avail.close+' · pulsa un hueco libre para asignar una cita'
      :'Estudio cerrado este día';
  }
  var statusOptions=[['todas','Todas las citas'],['confirmada','Confirmadas'],['completada','Completadas'],['cancelada','Canceladas']]
    .map(function(o){return '<option value="'+o[0]+'"'+(state.agendaStatus===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
  return '<div class="agenda-toolbar">'
    +'<button class="nav-btn" data-action="agenda-prev" aria-label="'+(isWeek?'Semana anterior':'Día anterior')+'">‹</button>'
    +'<div class="agenda-title"><h3>'+esc(title)+'</h3><p>'+esc(sub)+'</p></div>'
    +'<button class="nav-btn" data-action="agenda-next" aria-label="'+(isWeek?'Semana siguiente':'Día siguiente')+'">›</button>'
    +'<button class="btn btn-ghost btn-sm" data-action="agenda-today">Hoy</button>'
    +'<input type="date" id="agendaDateInput" value="'+esc(state.agendaDate)+'" aria-label="Ir a una fecha">'
    +'<div class="segmented" role="group" aria-label="Vista de la agenda">'
    +'<button class="'+(!isWeek?'on':'')+'" data-action="agenda-view" data-mode="dia" aria-pressed="'+(!isWeek)+'">Día</button>'
    +'<button class="'+(isWeek?'on':'')+'" data-action="agenda-view" data-mode="semana" aria-pressed="'+isWeek+'">Semana</button>'
    +'</div>'
    +'<button class="btn btn-solid btn-sm" data-action="agenda-new" data-date="'+esc(state.agendaDate)+'">+ Nueva cita</button>'
    +'</div>'
    +'<div class="agenda-filters">'
    +'<div class="search"><input id="agendaSearch" type="search" placeholder="Buscar por clienta, teléfono, correo, servicio o código…" '
    +'value="'+esc(state.agendaQuery)+'" aria-label="Buscar en todas las citas"></div>'
    +'<select id="agendaStatus" aria-label="Filtrar por estado">'+statusOptions+'</select>'
    +'</div>'
    +'<div id="agendaResults">'+agendaResultsHtml()+'</div>';
}

/* ---------- Backoffice: notificaciones de llegada tarde ---------- */
function notifItemHtml(n){
  var b=bookingById(n.bookingId);
  var nombre=n.nombre||(b?b.nombre:'Clienta');
  var telefono=n.telefono||(b?b.telefono:'');
  var email=n.email||(b?b.email:'');
  var serviceName=n.serviceName||(b?b.serviceName:'');
  var date=n.date||(b?b.date:'');
  var time=n.time||(b?b.time:'');
  var eta=time?lateEtaTime(date,time,n.delayMin):'';
  var fechaTxt=/^\d{4}-\d{2}-\d{2}$/.test(date)?longDate(date):date;
  var telHref=telefono?telefono.replace(/[^+\d]/g,''):'';
  var mailSubject=encodeURIComponent('Tu cita en Natalia López Studio');
  var mailBody=encodeURIComponent('Hola, '+firstName(nombre)+':\n\nSobre tu cita de '
    +serviceName+' ('+fechaTxt+' a las '+time+') y tu aviso de llegada tarde ('
    +lateLabel(n.delayMin,n.plus)+', llegada prevista a las '+eta+'):\n\n');
  return '<div class="notif-item'+(n.sinLeer?' is-unread':'')+(n.estado==='anulado'?' is-anulado':'')+'">'
    +'<div class="when"><strong>'+esc(notifTitle(n))+'</strong>'
    +'<span>'+esc(fechaTxt)+(time?' · cita a las '+esc(time):'')
    +(eta&&n.estado!=='anulado'?'<br>llegada prevista '+esc(eta):'')+'</span></div>'
    +'<div class="main"><strong>'+esc(nombre)+'</strong> '
    +'<span class="pill pill-notif-'+esc(n.estado)+'">'+esc(notifEstadoLabel(n))+'</span>'
    +(n.estado!=='anulado'?'<span class="pill pill-late">Llega tarde '+esc(lateLabel(n.delayMin,n.plus))+'</span>':'')
    +'<p>'+esc(serviceName)+' · '+esc(fechaTxt)+(time?' · '+esc(time):'')
    +(eta?' · llegada prevista a las '+esc(eta):'')+' · código '+esc(n.bookingId)+'</p>'
    +'<p>'+(telefono?'<a href="tel:'+esc(telHref)+'">'+esc(fmtPhone(telefono))+'</a>':'Sin teléfono')
    +' · '+(email?'<a href="mailto:'+esc(email)+'">'+esc(email)+'</a>':'Sin correo')+'</p>'
    +(n.message?'<p class="agenda-notes" style="margin-top:8px">«'+esc(n.message)+'»</p>':'')
    +'<p>Avisó '+esc(fmtSentAt(n.updatedAt))
    +(n.createdAt!==n.updatedAt?' · primer aviso '+esc(fmtSentAt(n.createdAt)):'')
    +(n.estado==='anulado'&&n.anuladoMotivo?' · '+esc(n.anuladoMotivo):'')
    +(n.estado!=='anulado'&&n.ultimoEvento?' · '+esc(n.ultimoEvento):'')
    +'</p></div>'
    +'<div class="acts">'
    +(b?'<button class="btn btn-solid btn-sm" data-action="notif-goto" data-id="'+esc(n.id)+'">Ver en Agenda</button>':'')
    +(n.sinLeer?'<button class="btn btn-ghost btn-sm" data-action="notif-read" data-id="'+esc(n.id)+'">Marcar leída</button>':'')
    +(n.estado!=='anulado'&&n.estado!=='resuelto'
      ? '<button class="btn btn-ghost btn-sm" data-action="notif-resolve" data-id="'+esc(n.id)+'">Marcar resuelta</button>' : '')
    +(telefono?'<a class="btn btn-ghost btn-sm" href="tel:'+esc(telHref)+'">Llamar</a>':'')
    +(email?'<a class="btn btn-ghost btn-sm" href="mailto:'+esc(email)+'?subject='+mailSubject+'&body='+mailBody+'">Escribir</a>':'')
    +(b?'<button class="btn btn-ghost btn-sm" data-action="notif-edit" data-id="'+esc(n.id)+'">Editar / reprogramar cita</button>':'')
    +'</div></div>';
}
function renderNotificacionesPanel(){
  reconcileNotifications();
  var counts={sinLeer:0,activas:0,resueltas:0,anuladas:0};
  state.notifications.forEach(function(n){
    if(n.sinLeer) counts.sinLeer++;
    if(n.estado==='anulado') counts.anuladas++;
    else if(n.estado==='resuelto') counts.resueltas++;
    else counts.activas++;
  });
  var estadoOptions=[['todas','Todas'],['sin-leer','Sin leer'],['leido','Leídas'],
    ['resuelto','Resueltas'],['anulado','Anuladas']]
    .map(function(o){return '<option value="'+o[0]+'"'+(state.notifEstado===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
  var filtered=state.notifications.filter(function(n){
    if(state.notifEstado==='todas') return true;
    if(state.notifEstado==='sin-leer') return n.sinLeer;
    return n.estado===state.notifEstado;
  });
  var list=sortedNotifications(filtered);
  return '<div class="demo-note" style="margin:0 0 20px"><strong>Avisos de llegada tarde.</strong> '
    +'Cuando una clienta avisa desde «Mis citas» de que llegará tarde, el aviso aparece aquí como notificación '
    +'y marca su cita en la Agenda. '
    +(isReal()
      ? 'Queda guardado en el servidor y aparece en este panel al abrirlo o al volver a esta pestaña.'
      : 'En esta demo queda guardado en este navegador y lo ves al abrir el backoffice (al momento si lo tienes abierto en otra pestaña).')
    +'</div>'
    +'<div class="stat-grid">'
    +'<div class="stat"><div class="num">'+counts.sinLeer+'</div><div class="lab">Sin leer</div><div class="sub">Avisos nuevos o actualizados</div></div>'
    +'<div class="stat"><div class="num">'+counts.activas+'</div><div class="lab">Avisos activos</div><div class="sub">Llegadas tarde por tener en cuenta</div></div>'
    +'<div class="stat"><div class="num">'+counts.resueltas+'</div><div class="lab">Resueltas</div><div class="sub">Ya tenidas en cuenta</div></div>'
    +'<div class="stat"><div class="num">'+counts.anuladas+'</div><div class="lab">Anuladas</div><div class="sub">Retiradas o de citas canceladas</div></div>'
    +'</div>'
    +'<div class="agenda-filters">'
    +'<select id="notifEstado" aria-label="Filtrar notificaciones por estado">'+estadoOptions+'</select>'
    +'</div>'
    +'<p class="group-title">Notificaciones ('+list.length+') · sin leer y citas más próximas primero</p>'
    +(list.length
      ? '<div class="rem-list">'+list.map(notifItemHtml).join('')+'</div>'
      : '<div class="agenda-empty"><h4>Sin notificaciones</h4><p>'
        +(state.notifications.length
          ? 'Ninguna notificación coincide con ese filtro.'
          : 'Todavía ninguna clienta ha avisado de que llegará tarde. Cuando lo haga desde «Mis citas», lo verás aquí y en su cita de la Agenda.')
        +'</p></div>');
}
/* Avisos recientes en Resumen: lo sin leer y activo, sin salir del panel */
function resumenNotificacionesHtml(){
  reconcileNotifications();
  var relevant=sortedNotifications(state.notifications.filter(function(n){
    return n.sinLeer||n.estado==='sin-leer'||n.estado==='leido';
  })).slice(0,3);
  if(!relevant.length) return '';
  var unread=unreadNotifCount();
  return '<section class="admin-block"><div class="head"><h3>Avisos de llegada tarde</h3>'
    +(unread?'<span class="pill pill-notif-sin-leer">'+unread+' sin leer</span>':'<span class="live"><i></i>Al día</span>')
    +'<button class="btn btn-ghost btn-sm" style="margin-left:auto" data-action="admin-tab" data-tab="notificaciones">Ver notificaciones</button></div>'
    +'<div class="rem-list">'+relevant.map(notifItemHtml).join('')+'</div></section>';
}

/* ---------- Backoffice: bandeja de recordatorios ---------- */
function remItemHtml(r){
  var b=state.bookings.filter(function(x){return x.id===r.bookingId;})[0];
  var canSimulate=!isReal()&&(r.estado==='programado'||r.estado==='pendiente');
  return '<div class="rem-item">'
    +'<div class="when"><strong>'+esc(fmtDateTime(r.sendAt))+'</strong>'
    +'<span>'+esc(remLabel(r.offsetH))+' · plantilla '+esc(r.plantilla)+'</span></div>'
    +'<div class="main"><strong>'+esc(b?b.nombre:'Clienta')+'</strong> '
    +'<span class="pill pill-rem-'+r.estado+'">'+esc(remEstadoLabel(r.estado))+'</span>'
    +(r.simulatedAt?'<span class="pill pill-closure">Prueba simulada</span>':'')
    +'<p>'+(b?esc(b.serviceName)+' · '+esc(longDate(b.date))+' · '+esc(b.time)+' · código '+esc(b.id):'Cita eliminada')
    +'<br>'+(r.channel==='email'?'Correo a ':'Teléfono (SMS/WhatsApp) ')
    +(r.destinatario?esc(r.channel==='telefono'?fmtPhone(r.destinatario):r.destinatario):'—')
    +(r.error?' · <span style="color:var(--danger)">'+esc(r.error)+'</span>':'')
    +(r.estado==='mostrado'&&r.shownAt?' · mostrado el '+esc(fmtDateTime(r.shownAt)):'')
    +(r.estado==='enviado'&&(r.sentAt||r.shownAt)?' · enviado el '+esc(fmtDateTime(r.sentAt||r.shownAt)):'')
    +(r.estado==='sin-proveedor'?' · no se ha enviado: falta configurar el proveedor de correo':'')
    +'</p></div>'
    +'<div class="acts"><button class="btn btn-ghost btn-sm" data-action="rem-preview" data-id="'+esc(r.id)+'">Vista previa</button>'
    +(canSimulate?'<button class="btn btn-solid btn-sm" data-action="rem-simulate" data-id="'+esc(r.id)+'">Prueba simulada</button>':'')
    +'</div></div>';
}
function renderRecordatoriosPanel(){
  refreshReminderStates();
  var estadoOptions=[['todos','Todos los estados'],['programado','Programados'],['pendiente','Pendientes de envío'],
    ['enviado','Enviados'],['sin-proveedor','Sin proveedor configurado'],
    ['mostrado','Mostrados en la app'],['cancelado','Cancelados'],['error','Con error']]
    .map(function(o){return '<option value="'+o[0]+'"'+(state.remEstado===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
  var canalOptions=[['todos','Todos los canales'],['email','Correo electrónico'],['telefono','Teléfono (SMS/WhatsApp)']]
    .map(function(o){return '<option value="'+o[0]+'"'+(state.remCanal===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
  var filtered=state.reminders.filter(function(r){
    return (state.remEstado==='todos'||r.estado===state.remEstado)
      &&(state.remCanal==='todos'||r.channel===state.remCanal);
  });
  var upcoming=filtered.filter(function(r){return r.estado==='programado'||r.estado==='pendiente';})
    .sort(function(a,b){return a.sendAt-b.sendAt;});
  var history=filtered.filter(function(r){return r.estado!=='programado'&&r.estado!=='pendiente';})
    .sort(function(a,b){return b.sendAt-a.sendAt;});
  var counts={programado:0,pendiente:0,mostrado:0,cancelado:0,error:0,enviado:0,'sin-proveedor':0};
  state.reminders.forEach(function(r){ counts[r.estado]=(counts[r.estado]||0)+1; });
  /* Plantillas con datos de ejemplo o de la próxima cita real */
  var sampleBooking=sortedBookings(state.bookings.filter(function(b){return b.status==='confirmada';}))[0]
    ||{nombre:'María',serviceName:'Manicura rusa con gel',extraNames:['Francesa'],
       date:isoOf(new Date()),time:'11:00',duration:100,id:'NL-EJEMPLO'};
  var tplCards=REM_OFFSETS.map(function(h){
    var t=reminderTemplate({offsetH:h},sampleBooking);
    return '<section class="admin-block" style="margin-bottom:0"><div class="head"><h3 style="font-size:23px">Plantilla '+esc(remLabel(h))+'</h3></div>'
      +'<div class="tpl-preview"><p class="subj">'+esc(t.asunto)+'</p>'+esc(t.cuerpo)+'</div></section>';
  }).join('');
  return '<div class="demo-note" style="margin:0 0 20px"><strong>Bandeja de recordatorios.</strong> '
    +'Cada cita confirmada programa automáticamente los avisos de 24 h, 12 h y 1 h antes (solo los que aún estén en el futuro). '
    +(isReal()
      ? (state.reminderEmailConfigured
        ? 'El envío por correo está configurado: el servidor los envía a la dirección registrada.'
        : 'El envío por correo aún no está configurado (SMTP): quedan en cola como pendientes y a la clienta no se le promete ningún correo.')
      : 'En esta demo no se envía correo ni SMS real con la página cerrada: quedan programados aquí y, si la clienta tiene la app abierta, se le muestran dentro.')
    +'</div>'
    +'<div class="stat-grid">'
    +'<div class="stat"><div class="num">'+counts.programado+'</div><div class="lab">Programados</div><div class="sub">Próximos envíos</div></div>'
    +'<div class="stat"><div class="num">'+counts.pendiente+'</div><div class="lab">Pendientes</div><div class="sub">'+(isReal()?'Hora llegada, en cola de envío':'Hora llegada, sin mostrar')+'</div></div>'
    +(isReal()
      ? '<div class="stat"><div class="num">'+counts.enviado+'</div><div class="lab">Enviados</div><div class="sub">'+counts['sin-proveedor']+' sin proveedor configurado</div></div>'
      : '<div class="stat"><div class="num">'+counts.mostrado+'</div><div class="lab">Mostrados en la app</div><div class="sub">Avisos ya vistos</div></div>')
    +'<div class="stat"><div class="num">'+state.users.length+'</div><div class="lab">Clientas registradas</div><div class="sub">Con cuenta e identificación</div></div>'
    +'</div>'
    +'<div class="agenda-filters">'
    +'<select id="remEstado" aria-label="Filtrar por estado">'+estadoOptions+'</select>'
    +'<select id="remCanal" aria-label="Filtrar por canal">'+canalOptions+'</select>'
    +'</div>'
    +'<p class="group-title">Próximos envíos ('+upcoming.length+')</p>'
    +(upcoming.length?'<div class="rem-list">'+upcoming.map(remItemHtml).join('')+'</div>'
      :'<div class="agenda-empty"><h4>Sin recordatorios en cola</h4><p>Cuando se confirme una cita con antelación, sus avisos de 24 h, 12 h y 1 h aparecerán aquí.</p></div>')
    +'<p class="group-title">Historial y estados ('+history.length+')</p>'
    +(history.length?'<div class="rem-list">'+history.map(remItemHtml).join('')+'</div>'
      :'<p class="muted" style="font-weight:300">Todavía no hay recordatorios mostrados, cancelados o con error.</p>')
    +'<p class="group-title">Plantillas de aviso</p>'
    +'<div class="profile-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">'+tplCards+'</div>';
}

function nextRemindersHtml(){
  refreshReminderStates();
  var next=state.reminders.filter(function(r){return r.estado==='programado'||r.estado==='pendiente';})
    .sort(function(a,b){return a.sendAt-b.sendAt;}).slice(0,5);
  if(!next.length) return '<p class="muted" style="font-weight:300">No hay recordatorios programados. Se crean solos al confirmar cada cita (24 h, 12 h y 1 h antes).</p>';
  return next.map(function(r){
    var b=state.bookings.filter(function(x){return x.id===r.bookingId;})[0];
    return '<div class="next-row"><div class="when"><strong>'+esc(remLabel(r.offsetH))+'</strong>'
      +'<span>'+esc(fmtDateTime(r.sendAt))+'</span></div>'
      +'<div class="who"><strong>'+esc(b?b.nombre:'Clienta')+'</strong><span>'
      +(b?esc(b.serviceName)+' · '+esc(longDate(b.date))+' · '+esc(b.time)+' · ':'')
      +(r.channel==='email'?'Correo a ':'Teléfono ')+esc(r.destinatario)+'</span></div>'
      +'<span class="pill pill-rem-'+r.estado+'">'+esc(remEstadoLabel(r.estado))+'</span></div>';
  }).join('');
}
function renderResumenPanel(){
  var todayIso=isoOf(new Date());
  var weekEnd=addDaysIso(todayIso,6);
  var confirmed=state.bookings.filter(function(b){return b.status==='confirmada';});
  var today=confirmed.filter(function(b){return b.date===todayIso;});
  var next7=confirmed.filter(function(b){return b.date>=todayIso&&b.date<=weekEnd;});
  var upcoming=sortedBookings(confirmed.filter(function(b){return b.date>=todayIso;}));
  var income=upcoming.reduce(function(a,b){return a+(+b.total||0);},0);
  var nextRows=upcoming.slice(0,5).map(function(b){
    var d=parseIso(b.date);
    var rowNotice=activeLateNotice(b.id);
    return '<div class="next-row"><div class="when"><strong>'+esc(b.time)+' – '+esc(bookingEnd(b))+'</strong>'
      +'<span>'+DAYS_CORTOS[d.getDay()]+' '+d.getDate()+' '+MESES_CORTOS[d.getMonth()]+'</span></div>'
      +'<div class="who"><strong>'+esc(b.nombre)+'</strong>'
      +(rowNotice?' <span class="pill pill-late">Llega tarde '+esc(lateLabel(rowNotice.delayMin,rowNotice.plus))+'</span>':'')
      +'<span>'+esc(b.serviceName)
      +(b.extraNames&&b.extraNames.length?' · '+esc(b.extraNames.join(' · ')):'')+'</span></div>'
      +'<span class="gold" style="font-weight:700">'+fmtPrice(b.total)+'</span>'
      +'<button class="btn btn-ghost btn-sm" data-action="agenda-goto-day" data-date="'+esc(b.date)+'">Ver en agenda</button></div>';
  }).join('');
  var nc=nextClosure();
  var closureBlock=nc
    ? '<div class="closure-banner"><strong>'+(closureStatus(nc)==='en curso'?'Cierre en curso':'Próximo cierre')+'</strong><span>'
      +esc(closureRangeText(nc))+' · '+esc(closureLabel(nc))+' · '+closureDays(nc)+' día'+(closureDays(nc)===1?'':'s')
      +'. La reserva en línea y la Agenda ya lo tienen en cuenta.</span>'
      +'<button class="btn btn-ghost btn-sm" style="margin-left:auto" data-action="admin-tab" data-tab="horario">Gestionar en Horario</button></div>'
    : '';
  return closureBlock+'<div class="stat-grid">'
    +'<div class="stat"><div class="num">'+today.length+'</div><div class="lab">Citas hoy</div>'
    +'<div class="sub">'+esc(longDate(todayIso))+'</div></div>'
    +'<div class="stat"><div class="num">'+next7.length+'</div><div class="lab">Próximos 7 días</div>'
    +'<div class="sub">Citas confirmadas</div></div>'
    +'<div class="stat"><div class="num">'+upcoming.length+'</div><div class="lab">Citas por venir</div>'
    +'<div class="sub">'+fmtPrice(income)+' estimados</div></div>'
    +'<div class="stat"><div class="num">'+state.services.filter(function(s){return s.active;}).length+'</div><div class="lab">Servicios activos</div>'
    +'<div class="sub">'+state.extras.length+' complementos · '+esc(state.avail.open)+'–'+esc(state.avail.close)+'</div></div>'
    +'</div>'
    +resumenNotificacionesHtml()
    +resumenStatsHtml()
    +'<section class="admin-block"><div class="head"><h3>Próximas citas</h3><span class="live"><i></i>En vivo</span>'
    +'<button class="btn btn-solid btn-sm" style="margin-left:auto" data-action="agenda-new" data-date="'+todayIso+'">+ Nueva cita</button></div>'
    +(nextRows||'<p class="muted" style="font-weight:300">No hay citas confirmadas por venir. Asigna la primera desde la Agenda.</p>')
    +'</section>'
    +'<section class="admin-block"><div class="head"><h3>Próximos recordatorios</h3>'
    +'<button class="btn btn-ghost btn-sm" style="margin-left:auto" data-action="admin-tab" data-tab="recordatorios">Ver bandeja</button></div>'
    +nextRemindersHtml()
    +'</section>'
    +'<section class="admin-block"><div class="head"><h3>Restablecer datos</h3></div>'
    +'<p style="font-weight:300;color:#4c483e;line-height:1.65">Devuelve servicios (con sus imágenes), complementos, horario, cierres y el carrusel de trabajos a su estado original. Las citas ya creadas se conservan.</p>'
    +(state.resetConfirm
      ? '<div class="confirm-line"><span>¿Seguro? Se perderán los cambios de carta, imágenes, horario, cierres y galería.</span><button class="btn btn-solid btn-sm" data-action="admin-reset-yes">Sí, restablecer</button><button class="btn btn-ghost btn-sm" data-action="admin-reset-no">Cancelar</button></div>'
      : '<p style="margin-top:16px"><button class="btn btn-ghost btn-sm" data-action="admin-reset">Restablecer datos</button></p>')
    +'</section>';
}
/* ---------- Backoffice: estadísticas y ventas ----------
   El periodo se aplica a la fecha de la cita. Venta = cita completada
   con importe cobrado asignado (0,00 € = cortesía). Las completadas sin
   importe son «cobros pendientes» y no suman ingresos hasta asignarlos.
   Conversión = ventas / reservas con desenlace (completadas, canceladas
   o confirmadas cuya hora ya pasó), para no penalizar reservas futuras. */
function diffDaysIso(a,b){ return Math.round((parseIso(b)-parseIso(a))/86400000); }
function statsRange(){
  var today=isoOf(new Date()), p=state.statsPeriod, start, end=today;
  if(p==='7d') start=addDaysIso(today,-6);
  else if(p==='90d') start=addDaysIso(today,-89);
  else if(p==='mes'){ var d=parseIso(today); start=isoOf(new Date(d.getFullYear(),d.getMonth(),1)); }
  else if(p==='mes-anterior'){
    var d2=parseIso(today);
    start=isoOf(new Date(d2.getFullYear(),d2.getMonth()-1,1));
    end=isoOf(new Date(d2.getFullYear(),d2.getMonth(),0));
  }
  else if(p==='personalizado'&&/^\d{4}-\d{2}-\d{2}$/.test(state.statsFrom)
      &&/^\d{4}-\d{2}-\d{2}$/.test(state.statsTo)&&state.statsFrom<=state.statsTo){
    start=state.statsFrom; end=state.statsTo;
  }
  else start=addDaysIso(today,-29);
  var days=diffDaysIso(start,end)+1;
  var prevEnd=addDaysIso(start,-1);
  return {start:start,end:end,days:days,prevStart:addDaysIso(prevEnd,-(days-1)),prevEnd:prevEnd};
}
function rangeText(start,end){
  var a=parseIso(start), b=parseIso(end);
  var fa=a.getDate()+' '+MESES_CORTOS[a.getMonth()]+(a.getFullYear()!==b.getFullYear()?' '+a.getFullYear():'');
  return fa+' – '+b.getDate()+' '+MESES_CORTOS[b.getMonth()]+' '+b.getFullYear();
}
function appointmentPassed(b){
  var today=isoOf(new Date());
  if(b.date<today) return true;
  if(b.date>today) return false;
  var now=new Date();
  return toMin(b.time)+bookingDuration(b)<=now.getHours()*60+now.getMinutes();
}
function hasDesenlace(b){ return b.status!=='confirmada'||appointmentPassed(b); }
function statsMetrics(start,end){
  var list=state.bookings.filter(function(b){ return b.date>=start&&b.date<=end; });
  var ventas=list.filter(isVenta);
  var ingresos=ventas.reduce(function(a,b){ return a+b.cobrado; },0);
  var conImporte=ventas.filter(function(b){ return b.cobrado>0; });
  var denom=list.filter(hasDesenlace).length;
  return {
    list:list,
    reservas:list.length,
    confirmadas:list.filter(function(b){return b.status==='confirmada';}).length,
    completadas:list.filter(function(b){return b.status==='completada';}).length,
    canceladas:list.filter(function(b){return b.status==='cancelada';}).length,
    ventas:ventas.length,
    cortesias:ventas.length-conImporte.length,
    ingresos:Math.round(ingresos*100)/100,
    previstoVentas:Math.round(ventas.reduce(function(a,b){return a+(+b.total||0);},0)*100)/100,
    ticket:conImporte.length?ingresos/conImporte.length:null,
    ventasConImporte:conImporte.length,
    pendientes:list.filter(isPendienteCobro).length,
    denom:denom,
    conversion:denom?ventas.length/denom:null,
    online:list.filter(function(b){return b.origen!=='admin';}).length,
    admin:list.filter(function(b){return b.origen==='admin';}).length
  };
}
function pctText(x){ return x==null?'—':(Math.round(x*1000)/10).toString().replace('.',',')+' %'; }
function deltaHtml(cur,prev,kind){
  if(cur==null||prev==null) return '<span class="delta flat">Sin datos del periodo anterior</span>';
  if(kind==='pp'){
    var pp=Math.round((cur-prev)*1000)/10;
    if(pp===0) return '<span class="delta flat">— Igual que el periodo anterior</span>';
    return '<span class="delta '+(pp>0?'up':'down')+'">'+(pp>0?'▲ +':'▼ −')
      +Math.abs(pp).toString().replace('.',',')+' puntos vs. periodo anterior</span>';
  }
  if(prev===0){
    return cur>0
      ? '<span class="delta up">▲ Nuevo frente al periodo anterior</span>'
      : '<span class="delta flat">— Igual que el periodo anterior</span>';
  }
  var pct=Math.round((cur-prev)/prev*1000)/10;
  if(pct===0) return '<span class="delta flat">— Igual que el periodo anterior</span>';
  return '<span class="delta '+(pct>0?'up':'down')+'">'+(pct>0?'▲ +':'▼ −')
    +Math.abs(pct).toString().replace('.',',')+' % vs. periodo anterior</span>';
}
function kpiHtml(num,lab,sub,delta,extra){
  return '<div class="kpi'+(extra?' '+extra:'')+'"><div class="num">'+num+'</div>'
    +'<div class="lab">'+lab+'</div><div class="sub">'+sub+'</div>'+(delta||'')+'</div>';
}
/* Cubos temporales: por día hasta 35 días; por semana en periodos largos */
function statsBuckets(range,list){
  var weekly=range.days>35, buckets=[], cur=range.start;
  while(cur<=range.end){
    var bEnd=weekly?addDaysIso(cur,6):cur;
    if(bEnd>range.end) bEnd=range.end;
    buckets.push({start:cur,end:bEnd,reservas:0,ventas:0,ingresos:0});
    cur=addDaysIso(bEnd,1);
  }
  list.forEach(function(b){
    var idx=Math.floor(diffDaysIso(range.start,b.date)/(weekly?7:1));
    var bk=buckets[idx];
    if(!bk) return;
    bk.reservas++;
    if(isVenta(b)){ bk.ventas++; bk.ingresos+=b.cobrado; }
  });
  buckets.forEach(function(bk){ bk.ingresos=Math.round(bk.ingresos*100)/100; });
  return {buckets:buckets,weekly:weekly};
}
function bucketLabel(bk,weekly){
  var d=parseIso(bk.start);
  return (weekly?'sem. ':'')+d.getDate()+' '+MESES_CORTOS[d.getMonth()];
}
function barsHtml(buckets,weekly,mode){
  var max=0;
  buckets.forEach(function(bk){
    max=Math.max(max,mode==='ingresos'?bk.ingresos:Math.max(bk.reservas,bk.ventas));
  });
  if(max<=0) max=1;
  var step=buckets.length<=10?1:buckets.length<=16?2:5;
  var cols=buckets.map(function(bk,i){
    var lab=(i%step===0||i===buckets.length-1)?bucketLabel(bk,weekly):'';
    var aria=rangeText(bk.start,bk.end)+': '+bk.reservas+(bk.reservas===1?' reserva, ':' reservas, ')
      +bk.ventas+(bk.ventas===1?' venta, ':' ventas, ')+fmtMoney(bk.ingresos)+' de ingresos';
    var bars=mode==='ingresos'
      ? '<span class="bar ing" style="height:'+Math.max(1,bk.ingresos/max*100)+'%"></span>'
      : '<span class="bar res" style="height:'+Math.max(1,bk.reservas/max*100)+'%"></span>'
        +'<span class="bar ven" style="height:'+Math.max(1,bk.ventas/max*100)+'%"></span>';
    return '<button type="button" class="bar-col'+(state.statsBucket===i?' sel':'')+'" '
      +'data-action="stats-bucket" data-i="'+i+'" aria-label="'+esc(aria)+'" title="'+esc(aria)+'">'
      +'<span class="pair">'+bars+'</span><span class="blab">'+esc(lab)+'</span></button>';
  }).join('');
  return '<div class="bars" role="group" aria-label="'
    +(mode==='ingresos'?'Ingresos por '+(weekly?'semana':'día'):'Reservas y ventas por '+(weekly?'semana':'día'))
    +'. Toca una columna para ver sus valores.">'+cols+'</div>';
}
function statsTableHtml(buckets,weekly){
  var rows=buckets.map(function(bk){
    return '<tr><td>'+esc(rangeText(bk.start,bk.end))+'</td><td>'+bk.reservas+'</td><td>'
      +bk.ventas+'</td><td>'+fmtMoney(bk.ingresos)+'</td></tr>';
  }).join('');
  return '<details class="stats-details"><summary>Ver datos en tabla</summary>'
    +'<table class="stats-table"><thead><tr><th>'+(weekly?'Semana':'Día')
    +'</th><th>Reservas</th><th>Ventas</th><th>Ingresos</th></tr></thead><tbody>'
    +rows+'</tbody></table></details>';
}
function funnelHtml(m){
  var row=function(lab,sub,val,base,cls){
    var w=base?Math.max(2,val/base*100):0;
    return '<div class="funnel-row"><div class="flab">'+lab+'<span>'+sub+'</span></div>'
      +'<div class="funnel-track"><div class="funnel-fill '+cls+'" style="width:'+w+'%"></div></div>'
      +'<div class="fval">'+val+'</div></div>';
  };
  return '<div class="funnel">'
    +row('Reservadas','Citas con fecha en el periodo',m.reservas,m.reservas,'f1')
    +row('Completadas',pctText(m.reservas?m.completadas/m.reservas:null)+' de las reservadas',m.completadas,m.reservas,'f2')
    +row('Ventas con importe',pctText(m.completadas?m.ventas/m.completadas:null)+' de las completadas',m.ventas,m.reservas,'f3')
    +'</div>'
    +'<div class="funnel-aside">'
    +'<span class="pill pill-off">'+m.canceladas+' canceladas</span>'
    +'<span class="pill pill-cobro-pend">'+m.pendientes+' completadas sin importe</span>'
    +'<span class="pill pill-ok">'+(m.reservas-m.denom)+' futuras sin desenlace</span>'
    +(m.cortesias?'<span class="pill pill-cortesia">'+m.cortesias+' cortesías (0,00 €)</span>':'')
    +'<span class="pill pill-closure">'+m.online+' en línea · '+m.admin+' desde Agenda</span>'
    +'</div>'
    +'<p class="muted" style="font-weight:300;font-size:13.5px;line-height:1.65;margin-top:14px">'
    +'Conversión <strong style="color:var(--ink)">'+pctText(m.conversion)+'</strong>: '
    +m.ventas+(m.ventas===1?' venta entre ':' ventas entre ')+m.denom+' reservas con desenlace (completadas, canceladas o cuya hora ya pasó). '
    +'Las '+(m.reservas-m.denom)+' reservas futuras no cuentan en el denominador.</p>';
}
function treatmentsHtml(m){
  var groups={}, order=[];
  m.list.forEach(function(b){
    var key=b.serviceId||b.serviceName;
    if(!groups[key]){
      var svc=b.serviceId?svcById(b.serviceId):null;
      groups[key]={name:b.serviceName,category:svc?svc.category:'',reservas:0,completadas:0,
        canceladas:0,ventas:0,ingresos:0,conImporte:0,denom:0};
      order.push(key);
    }
    var g=groups[key];
    g.reservas++;
    if(b.status==='completada') g.completadas++;
    if(b.status==='cancelada') g.canceladas++;
    if(hasDesenlace(b)) g.denom++;
    if(isVenta(b)){ g.ventas++; g.ingresos+=b.cobrado; if(b.cobrado>0) g.conImporte++; }
  });
  var rows=order.map(function(k){ return groups[k]; }).sort(function(a,b){
    return b.ingresos-a.ingresos||b.ventas-a.ventas||b.reservas-a.reservas;
  });
  if(!rows.length) return '<p class="muted" style="font-weight:300">Sin tratamientos en el periodo.</p>';
  var maxIng=Math.max.apply(null,rows.map(function(g){return g.ingresos;}).concat([0]));
  return rows.map(function(g){
    var cuota=m.ingresos?g.ingresos/m.ingresos:null;
    var ticket=g.conImporte?g.ingresos/g.conImporte:null;
    return '<div class="treat-row"><div class="treat-head"><h4>'+esc(g.name)+'</h4>'
      +(g.category?'<span class="cat">'+esc(g.category)+'</span>':'')
      +'<span class="ing">'+fmtMoney(g.ingresos)+'</span></div>'
      +'<div class="treat-track" role="img" aria-label="Cuota de ingresos: '+esc(pctText(cuota))+'">'
      +'<div class="treat-fill" style="width:'+(maxIng?Math.max(1,g.ingresos/maxIng*100):0)+'%"></div></div>'
      +'<div class="treat-metrics">'
      +'<span><strong>'+g.reservas+'</strong> '+(g.reservas===1?'reserva':'reservas')+'</span>'
      +'<span><strong>'+g.ventas+'</strong> '+(g.ventas===1?'venta':'ventas')+'</span>'
      +'<span>Conversión <strong>'+pctText(g.denom?g.ventas/g.denom:null)+'</strong></span>'
      +'<span>Ticket medio <strong>'+(ticket==null?'—':fmtMoney(ticket))+'</strong></span>'
      +'<span>Cuota de ingresos <strong>'+pctText(cuota)+'</strong></span>'
      +'<span><strong>'+g.canceladas+'</strong> canceladas</span>'
      +'</div></div>';
  }).join('')
  +'<p class="muted" style="font-weight:300;font-size:13px;line-height:1.6;margin-top:12px">'
  +'El ingreso de cada venta se atribuye entero a su tratamiento principal; los complementos ya van incluidos en el importe cobrado y no se suman otra vez.</p>';
}
function complementosHtml(m){
  var counts={};
  m.list.filter(function(b){return b.status!=='cancelada';}).forEach(function(b){
    (b.extraNames||[]).forEach(function(n){ counts[n]=(counts[n]||0)+1; });
  });
  var rows=Object.keys(counts).map(function(n){ return {name:n,n:counts[n]}; })
    .sort(function(a,b){ return b.n-a.n; }).slice(0,8);
  if(!rows.length) return '<p class="muted" style="font-weight:300;line-height:1.65">Ningún complemento añadido en las reservas del periodo. Cuando las clientas añadan nail art o extras, verás aquí los más pedidos.</p>';
  var max=rows[0].n;
  return '<div class="mini-bars">'+rows.map(function(r){
    return '<div class="mini-bar-row"><span>'+esc(r.name)+'</span><strong>'+r.n
      +(r.n===1?' vez':' veces')+'</strong>'
      +'<span class="mb-track"><span class="mb-fill" style="display:block;width:'
      +Math.max(2,r.n/max*100)+'%"></span></span></div>';
  }).join('')+'</div>'
  +'<p class="muted" style="font-weight:300;font-size:13px;line-height:1.6;margin-top:12px">Conteo en reservas no canceladas del periodo; su importe ya está dentro del cobro de cada cita.</p>';
}
function heatmapHtml(m){
  var franjas=[
    {lab:'Mañana',sub:'antes de las 13:00',test:function(min){return min<780;}},
    {lab:'Mediodía',sub:'13:00–16:00',test:function(min){return min>=780&&min<960;}},
    {lab:'Tarde',sub:'desde las 16:00',test:function(min){return min>=960;}}
  ];
  var dias=[1,2,3,4,5,6,0], cells={}, max=0, peak=null;
  dias.forEach(function(d){ franjas.forEach(function(f,i){ cells[d+'-'+i]={r:0,v:0}; }); });
  m.list.filter(function(b){return b.status!=='cancelada';}).forEach(function(b){
    var d=parseIso(b.date).getDay(), min=toMin(b.time), fi=0;
    franjas.forEach(function(f,i){ if(f.test(min)) fi=i; });
    var c=cells[d+'-'+fi];
    c.r++; if(isVenta(b)) c.v++;
    if(c.r>max){ max=c.r; peak={dia:DAYS_LARGOS[d],franja:franjas[fi].lab.toLowerCase(),n:c.r}; }
  });
  var head='<div></div>'+franjas.map(function(f){
    return '<div class="hhead">'+f.lab+'<br><span style="letter-spacing:0;text-transform:none;font-weight:300">'+f.sub+'</span></div>';
  }).join('');
  var body=dias.map(function(d){
    return '<div class="hday">'+DAYS_LARGOS[d]+'</div>'+franjas.map(function(f,i){
      var c=cells[d+'-'+i];
      var alpha=max?0.05+0.5*(c.r/max):0.05;
      return '<div class="hcell" style="background:rgba(197,160,89,'+alpha.toFixed(2)+')" '
        +'aria-label="'+esc(DAYS_LARGOS[d]+', '+f.lab+': '+c.r+' reservas, '+c.v+' ventas')+'">'
        +'<strong>'+c.r+'</strong><span>'+c.v+(c.v===1?' venta':' ventas')+'</span></div>';
    }).join('');
  }).join('');
  return '<div class="heat" role="img" aria-label="Reservas no canceladas por día de la semana y franja horaria">'
    +head+body+'</div>'
    +(peak&&peak.n?'<p class="muted" style="font-weight:300;font-size:13.5px;line-height:1.65;margin-top:14px">'
      +'Momento con más demanda: <strong style="color:var(--ink)">'+esc(peak.dia.toLowerCase())
      +' por la '+esc(peak.franja)+'</strong>, con '+peak.n+' reservas no canceladas en el periodo.</p>':'');
}
function clientKey(b){
  return b.userId||normalizeEmail(b.email)||phoneKey(b.telefono||'')
    ||String(b.nombre||'').trim().toLowerCase();
}
function clientasHtml(range,m){
  var first={};
  state.bookings.filter(function(b){return b.status!=='cancelada';}).forEach(function(b){
    var k=clientKey(b);
    if(k&&(!first[k]||b.date<first[k])) first[k]=b.date;
  });
  var seen={}, nuevas=0, recurrentes=0;
  m.list.filter(function(b){return b.status!=='cancelada';}).forEach(function(b){
    var k=clientKey(b);
    if(!k||seen[k]) return;
    seen[k]=true;
    if(first[k]&&first[k]<range.start) recurrentes++; else nuevas++;
  });
  var total=nuevas+recurrentes;
  if(!total) return '<p class="muted" style="font-weight:300;line-height:1.65">Sin clientas con reserva en el periodo.</p>';
  var row=function(lab,n,cls){
    return '<div class="mini-bar-row"><span>'+lab+'</span><strong>'+n+' · '
      +pctText(total?n/total:null)+'</strong><span class="mb-track"><span class="mb-fill" '
      +'style="display:block;width:'+Math.max(2,n/total*100)+'%;background:'+cls+'"></span></span></div>';
  };
  return '<div class="mini-bars">'
    +row('Clientas nuevas (primera reserva en el periodo)',nuevas,'var(--champagne)')
    +row('Clientas recurrentes (ya habían reservado antes)',recurrentes,'var(--ink)')
    +'</div><p class="muted" style="font-weight:300;font-size:13px;line-height:1.6;margin-top:12px">'
    +'Derivado del historial de reservas guardado (cuenta, correo o teléfono); no incluye visitas sin reserva registrada.</p>';
}
function pendientesHtml(range){
  var pend=sortedBookings(pendientesCobro());
  if(!pend.length){
    return '<section class="admin-block" id="statsPendientes"><div class="head"><h3>Cobros pendientes de asignar</h3>'
      +'<span class="live"><i></i>Al día</span></div>'
      +'<p class="muted" style="font-weight:300;line-height:1.65">Ninguna cita completada está sin importe. '
      +'Al completar una cita se te pedirá el importe cobrado, con el total previsto precargado.</p></section>';
  }
  var shown=pend.slice(0,20);
  var rows=shown.map(function(b){
    var fuera=b.date<range.start||b.date>range.end;
    return '<div class="pend-row"><div class="pend-main"><strong>'+esc(b.nombre)+'</strong>'
      +(fuera?' <span class="pill pill-closure">Fuera del periodo</span>':'')
      +'<span>'+esc(b.serviceName)
      +(b.extraNames&&b.extraNames.length?' · '+esc(b.extraNames.join(' · ')):'')
      +'<br>'+esc(longDate(b.date))+' · '+esc(b.time)+' · previsto <strong style="color:var(--ink)">'
      +fmtMoney(b.total)+'</strong> · código '+esc(b.id)+'</span></div>'
      +'<div class="pend-form"><span class="money-wrap">'
      +'<input id="pend-'+esc(b.id)+'" type="text" inputmode="decimal" autocomplete="off" '
      +'value="'+moneyInputValue(b.total)+'" aria-label="Importe cobrado de '+esc(b.nombre)+' en euros">'
      +'<span aria-hidden="true">€</span></span>'
      +'<button class="btn btn-solid btn-sm" data-action="stats-pending-save" data-id="'+esc(b.id)+'">Guardar cobro</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="stats-pending-cortesia" data-id="'+esc(b.id)+'">Cortesía 0 €</button>'
      +'</div></div>';
  }).join('');
  return '<section class="admin-block" id="statsPendientes"><div class="head"><h3>Cobros pendientes de asignar</h3>'
    +'<span class="pill pill-cobro-pend">'+pend.length+' sin importe</span></div>'
    +'<p class="muted" style="font-weight:300;line-height:1.65;margin-bottom:16px">Citas completadas que aún no cuentan como venta. '
    +'El importe viene precargado con el total previsto: ajústalo si cobraste otra cantidad (descuento, bono, propina) y guarda. '
    +'Las más antiguas van primero.</p>'
    +rows
    +(pend.length>shown.length?'<p class="muted" style="font-weight:300;font-size:13.5px">Y '
      +(pend.length-shown.length)+' más: asigna estas y aparecerán las siguientes.</p>':'')
    +'</section>';
}
function statsDefinitionsHtml(){
  return '<section class="admin-block"><div class="head"><h3>Cómo se calculan</h3></div>'
    +'<dl class="stats-defs">'
    +'<div><dt>Volumen de reservas</dt><dd>Citas cuya fecha cae en el periodo elegido, con su desglose por estado (confirmadas, completadas y canceladas).</dd></div>'
    +'<div><dt>Reserva convertida en venta</dt><dd>Cita completada con el importe cobrado asignado por administración. Una cortesía de 0,00 € también es venta, y se distingue como tal.</dd></div>'
    +'<div><dt>Conversión</dt><dd>Ventas divididas entre las reservas con desenlace: completadas, canceladas o confirmadas cuya hora ya pasó. Las reservas futuras no penalizan.</dd></div>'
    +'<div><dt>Ingresos y ticket medio</dt><dd>Ingresos: suma de importes cobrados asignados. Ticket medio: ingresos entre las ventas con importe mayor que cero, para que las cortesías no lo rebajen.</dd></div>'
    +'<div><dt>Cobros pendientes</dt><dd>Citas completadas sin importe: no suman ingresos ni cuentan como venta hasta que asignes cuánto se cobró. Nada se estima por ti.</dd></div>'
    +'<div><dt>Comparación</dt><dd>Cada tarjeta se compara con el periodo anterior de la misma duración, justo antes del elegido.</dd></div>'
    +'</dl></section>';
}
function renderEstadisticasPanel(){
  var range=statsRange();
  var m=statsMetrics(range.start,range.end);
  var prev=statsMetrics(range.prevStart,range.prevEnd);
  var pendTotal=pendientesCobro();
  var pendPrevisto=pendTotal.reduce(function(a,b){return a+(+b.total||0);},0);
  var periods=[['7d','7 días'],['30d','30 días'],['90d','90 días'],['mes','Este mes'],
    ['mes-anterior','Mes anterior'],['personalizado','Personalizado']];
  var chips=periods.map(function(p){
    return '<button type="button" class="chip'+(state.statsPeriod===p[0]?' active':'')+'" '
      +'data-action="stats-period" data-period="'+p[0]+'" aria-pressed="'+(state.statsPeriod===p[0])+'">'+p[1]+'</button>';
  }).join('');
  var custom=state.statsPeriod==='personalizado'
    ? '<div class="stats-range">'
      +'<div class="field"><label for="statsFromInput">Desde</label>'
      +'<input type="date" id="statsFromInput" aria-label="Fecha inicial del periodo" value="'+esc(state.statsFrom||range.start)+'"></div>'
      +'<div class="field"><label for="statsToInput">Hasta</label>'
      +'<input type="date" id="statsToInput" aria-label="Fecha final del periodo" value="'+esc(state.statsTo||range.end)+'"></div>'
      +'<button class="btn btn-solid btn-sm" data-action="stats-custom-apply" style="min-height:46px">Aplicar rango</button>'
      +'</div>'
    : '';
  var head='<div class="stats-period" role="group" aria-label="Periodo de las estadísticas">'+chips+'</div>'
    +custom
    +'<p class="stats-range-note">Periodo: <strong style="color:var(--ink)">'+esc(rangeText(range.start,range.end))
    +'</strong> ('+range.days+(range.days===1?' día':' días')+') · comparación con '
    +esc(rangeText(range.prevStart,range.prevEnd))+'. El periodo se aplica a la fecha de la cita.</p>';
  var diffVentas=Math.round((m.ingresos-m.previstoVentas)*100)/100;
  var kpis='<div class="kpi-grid">'
    +kpiHtml(m.reservas,'Reservas',
      m.confirmadas+' confirmadas · '+m.completadas+' completadas · '+m.canceladas+' canceladas',
      deltaHtml(m.reservas,prev.reservas,'pct'))
    +kpiHtml(m.ventas,'Ventas',
      'Completadas con importe asignado'+(m.cortesias?' · '+m.cortesias+' cortesías':''),
      deltaHtml(m.ventas,prev.ventas,'pct'))
    +kpiHtml(pctText(m.conversion),'Conversión',
      m.denom?m.ventas+(m.ventas===1?' venta de ':' ventas de ')+m.denom+' reservas con desenlace':'Aún sin reservas con desenlace',
      deltaHtml(m.conversion,prev.conversion,'pp'))
    +kpiHtml(fmtMoney(m.ingresos),'Ingresos',
      'Previsto de esas ventas: '+fmtMoney(m.previstoVentas)
        +(m.ventas?' · '+(diffVentas===0?'sin diferencia':(diffVentas>0?'+':'−')+fmtMoney(Math.abs(diffVentas))):''),
      deltaHtml(m.ingresos,prev.ingresos,'pct'))
    +kpiHtml(m.ticket==null?'—':fmtMoney(m.ticket),'Ticket medio',
      'Sobre '+m.ventasConImporte+' ventas con importe mayor que cero',
      deltaHtml(m.ticket,prev.ticket,'pct'))
    +'<button type="button" class="kpi'+(pendTotal.length?' alert':'')+'" data-action="stats-goto-pendientes" '
      +'aria-label="Ir a la lista de cobros pendientes de asignar">'
      +'<div class="num">'+pendTotal.length+'</div><div class="lab">Cobros pendientes</div>'
      +'<div class="sub">'+(pendTotal.length
        ? m.pendientes+' en el periodo · '+fmtMoney(pendPrevisto)+' previstos por asignar en total. Toca para asignarlos.'
        : 'Todas las citas completadas tienen su importe asignado.')
      +'</div></button>'
    +'</div>';
  if(!m.reservas){
    return head+kpis
      +'<div class="agenda-empty" style="margin-bottom:20px"><h4>Todavía sin reservas en este periodo</h4>'
      +'<p>Cuando haya citas con fecha en el periodo, aquí verás su volumen, cuántas se convierten en venta, '
      +'los ingresos reales y qué tratamientos funcionan mejor. Al completar una cita se te pedirá el importe cobrado; '
      +'hasta asignarlo, esa cita no sumará como ingreso.</p>'
      +'<button class="btn btn-solid btn-sm" data-action="admin-tab" data-tab="agenda">Ir a la Agenda</button></div>'
      +pendientesHtml(range)
      +statsDefinitionsHtml();
  }
  var bk=statsBuckets(range,m.list);
  var sel=(state.statsBucket!=null&&bk.buckets[state.statsBucket])?bk.buckets[state.statsBucket]:null;
  var detail=sel
    ? '<strong>'+esc(rangeText(sel.start,sel.end))+'</strong>: '+sel.reservas
      +(sel.reservas===1?' reserva · ':' reservas · ')+sel.ventas+(sel.ventas===1?' venta · ':' ventas · ')
      +fmtMoney(sel.ingresos)+' de ingresos.'
    : 'Toca una columna para ver sus valores. En el periodo: <strong>'+m.reservas
      +(m.reservas===1?' reserva · ':' reservas · ')+m.ventas+(m.ventas===1?' venta · ':' ventas · ')
      +fmtMoney(m.ingresos)+'</strong> de ingresos.';
  var charts='<section class="admin-block"><div class="head"><h3>Reservas y ventas por '
    +(bk.weekly?'semana':'día')+'</h3></div>'
    +'<div class="chart-legend"><span><span class="sw sw-res"></span>Reservas</span>'
    +'<span><span class="sw sw-ven"></span>Ventas (completadas con importe)</span></div>'
    +barsHtml(bk.buckets,bk.weekly,'volumen')
    +'<p class="chart-detail">'+detail+'</p>'
    +statsTableHtml(bk.buckets,bk.weekly)
    +'</section>'
    +'<section class="admin-block"><div class="head"><h3>Ingresos por '+(bk.weekly?'semana':'día')+'</h3>'
    +'<span class="live"><i></i>'+fmtMoney(m.ingresos)+' en el periodo</span></div>'
    +'<div class="chart-legend"><span><span class="sw sw-ing"></span>Importe cobrado asignado</span></div>'
    +barsHtml(bk.buckets,bk.weekly,'ingresos')
    +'<p class="chart-detail">'+detail+'</p>'
    +'</section>';
  return head+kpis
    +pendientesHtml(range)
    +charts
    +'<section class="admin-block"><div class="head"><h3>De reserva a venta</h3></div>'
    +funnelHtml(m)+'</section>'
    +'<section class="admin-block"><div class="head"><h3>Estadísticas por tratamiento</h3>'
    +'<span class="muted" style="font-size:13px;font-weight:300">Ordenados por ingresos</span></div>'
    +treatmentsHtml(m)+'</section>'
    +'<div class="stats-cols">'
    +'<section class="admin-block"><div class="head"><h3>Días y franjas con más demanda</h3></div>'
    +heatmapHtml(m)+'</section>'
    +'<div>'
    +'<section class="admin-block"><div class="head"><h3>Clientas nuevas y recurrentes</h3></div>'
    +clientasHtml(range,m)+'</section>'
    +'<section class="admin-block"><div class="head"><h3>Complementos más pedidos</h3></div>'
    +complementosHtml(m)+'</section>'
    +'</div></div>'
    +statsDefinitionsHtml();
}
/* Resumen: ventas recientes y acceso directo a Estadísticas */
function resumenStatsHtml(){
  var today=isoOf(new Date());
  var m=statsMetrics(addDaysIso(today,-29),today);
  var pend=pendientesCobro().length;
  return '<section class="admin-block"><div class="head"><h3>Ventas e ingresos</h3>'
    +(pend?'<span class="pill pill-cobro-pend">'+pend+' cobro'+(pend===1?'':'s')+' pendiente'+(pend===1?'':'s')+'</span>'
      :'<span class="live"><i></i>Cobros al día</span>')
    +'<button class="btn btn-ghost btn-sm" style="margin-left:auto" data-action="admin-tab" data-tab="estadisticas">Ver estadísticas</button></div>'
    +'<p class="muted" style="font-weight:300;line-height:1.65">Últimos 30 días: <strong style="color:var(--ink)">'
    +m.reservas+(m.reservas===1?' reserva':' reservas')+'</strong>, <strong style="color:var(--ink)">'
    +m.ventas+(m.ventas===1?' venta':' ventas')+'</strong> '
    +'y <strong style="color:var(--ink)">'+fmtMoney(m.ingresos)+'</strong> cobrados'
    +(m.ticket!=null?' · ticket medio '+fmtMoney(m.ticket):'')
    +' · conversión '+pctText(m.conversion)+'.</p></section>';
}

function serviceImageToolsHtml(s){
  var pending=state.pendingImage&&state.pendingImage.serviceId===s.id?state.pendingImage:null;
  if(pending){
    return '<div class="img-pending"><img src="'+esc(pending.src)+'" alt="Vista previa de la imagen de '+esc(s.name)+'">'
      +'<div class="p-txt"><strong>Vista previa · '+esc(pending.source)+'</strong>'
      +'<span>Así se verá en la tarjeta de «'+esc(s.name)+'» en la carta pública, con recorte panorámico. Aún no está guardada.</span></div>'
      +'<button class="btn btn-solid btn-sm" data-action="svc-image-save" data-id="'+esc(s.id)+'">Guardar imagen</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="svc-image-discard" data-id="'+esc(s.id)+'">Descartar</button></div>';
  }
  var isUrl=s.image&&/^https?:\/\//i.test(s.image);
  var status=s.image
    ? '<span class="img-status"><strong>Imagen enlazada</strong> · '+(isUrl?'desde URL':'subida desde el panel')+' · visible en la carta</span>'
    : '<span class="img-status">Sin imagen · en la carta se muestra el diseño de su categoría</span>';
  var err=state.imageError&&state.imageError.id===s.id
    ? '<div class="img-error" role="alert">'+esc(state.imageError.msg)+'</div>' : '';
  return '<div class="svc-image-tools">'+status
    +'<label class="file-btn">'+(s.image?'Cambiar imagen':'Subir imagen')
    +'<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-svc-file="'+esc(s.id)+'" aria-label="Subir imagen para '+esc(s.name)+'"></label>'
    +'<input type="url" id="svcUrl-'+esc(s.id)+'" placeholder="…o pega la URL de una imagen (https://)" value="'+(isUrl?esc(s.image):'')+'" aria-label="URL de la imagen de '+esc(s.name)+'">'
    +'<button class="toggle" data-action="svc-image-url" data-id="'+esc(s.id)+'">Enlazar URL</button>'
    +(s.image?'<button class="link-btn danger" data-action="svc-image-remove" data-id="'+esc(s.id)+'">Quitar imagen</button>':'')
    +'</div>'+err;
}
function renderServiciosPanel(){
  var primaryCats=CATEGORIES.filter(function(c){return c!=='Nail Art'&&c!=='Extras';});
  var svcRows=state.services.map(function(s,i){
    var del = state.deleteServiceTarget===s.id
      ? '<span class="cell-del" style="display:flex;gap:6px"><button class="btn btn-solid btn-sm" data-action="admin-del-service-yes" data-id="'+esc(s.id)+'">Eliminar</button><button class="btn btn-ghost btn-sm" data-action="admin-del-cancel">No</button></span>'
      : '<button class="icon-btn cell-del" data-action="admin-del-service" data-id="'+esc(s.id)+'" aria-label="Eliminar '+esc(s.name)+'">✕</button>';
    var catSel='<select data-admin="service-category" data-id="'+esc(s.id)+'" aria-label="Categoría de '+esc(s.name)+'">'
      +primaryCats.map(function(c){return '<option'+(s.category===c?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select>';
    return '<div class="admin-row svc-row">'
      +'<div class="svc-thumb" aria-hidden="true">'+artFor(s.category,i+1)
      +(s.image?'<img src="'+esc(s.image)+'" alt="" loading="lazy" onerror="this.remove()">':'')+'</div>'
      +'<div class="name-cell"><input value="'+esc(s.name)+'" data-admin="service-name" data-id="'+esc(s.id)+'" aria-label="Nombre del servicio">'
      +'<div class="svc-cat-row">'+catSel+(s.desde?'<span class="cat">precio «desde»</span>':'')+'</div>'
      +'<input class="svc-tag-input" maxlength="48" placeholder="Etiqueta breve opcional (ej.: mantenimiento)" value="'+esc(s.tag||'')+'" data-admin="service-tag" data-id="'+esc(s.id)+'" aria-label="Etiqueta breve de '+esc(s.name)+'"></div>'
      +'<input class="cell-price" type="number" step="0.5" min="0" value="'+s.price+'" data-admin="service-price" data-id="'+esc(s.id)+'" aria-label="Precio en euros">'
      +'<input class="cell-dur" type="number" step="5" min="5" value="'+s.duration+'" data-admin="service-duration" data-id="'+esc(s.id)+'" aria-label="Duración en minutos">'
      +'<button class="toggle cell-toggle'+(s.active?'':' off')+'" data-action="admin-toggle-service" data-id="'+esc(s.id)+'">'+(s.active?'Activo':'Pausado')+'</button>'
      +del
      +serviceImageToolsHtml(s)
      +'</div>';
  }).join('');
  var nd=state.newSvcDraft;
  var catOptions=primaryCats.map(function(c){return '<option'+(nd.cat===c?' selected':'')+'>'+esc(c)+'</option>';}).join('');
  var newImg=state.newSvcImage
    ? '<img src="'+esc(state.newSvcImage)+'" alt="Vista previa de la imagen del nuevo tratamiento">'
      +'<span class="img-status"><strong>Imagen lista</strong> · se enlazará al crear el tratamiento</span>'
      +'<button class="link-btn danger" data-action="new-svc-image-remove">Quitar</button>'
    : '<span class="img-status">Imagen del tratamiento (opcional): súbela o enlázala por URL y aparecerá en su tarjeta.</span>';
  return '<section class="admin-block"><div class="head"><h3>Tratamientos</h3><span class="live"><i></i>En vivo</span>'
    +'<span class="muted" style="font-size:13px">Miniatura e imagen de la carta · nombre · precio (€) · duración (min)</span></div>'
    +'<p class="muted" style="font-size:13.5px;font-weight:300;margin:-6px 0 8px;line-height:1.6">La imagen de cada tratamiento es la que se ve en su tarjeta del frontend. Súbela desde tu dispositivo (se comprime automáticamente) o enlázala por URL, revisa la vista previa y guarda: la carta se actualiza al instante.</p>'
    +svcRows+'</section>'
    +'<section class="admin-block"><div class="head"><h3>Añadir tratamiento</h3></div>'
    +'<div class="add-grid">'
    +'<input id="newSvcName" placeholder="Nombre del tratamiento" aria-label="Nombre del nuevo tratamiento" value="'+esc(nd.name)+'">'
    +'<select id="newSvcCat" aria-label="Categoría">'+catOptions+'</select>'
    +'<input id="newSvcPrice" type="number" step="0.5" min="0" placeholder="Precio €" aria-label="Precio en euros" value="'+esc(nd.price)+'">'
    +'<input id="newSvcDur" type="number" step="5" min="5" placeholder="Minutos" aria-label="Duración en minutos" value="'+esc(nd.dur)+'">'
    +'<input id="newSvcDesc" class="full" placeholder="Descripción breve (opcional)" aria-label="Descripción" value="'+esc(nd.desc)+'">'
    +'<input id="newSvcTag" class="full" maxlength="48" placeholder="Etiqueta breve opcional (ej.: mantenimiento)" aria-label="Etiqueta breve" value="'+esc(nd.tag||'')+'">'
    +'<div class="new-svc-image full">'+newImg
    +'<label class="file-btn">'+(state.newSvcImage?'Cambiar imagen':'Subir imagen')
    +'<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-new-svc-file="1" aria-label="Subir imagen del nuevo tratamiento"></label>'
    +'<input type="url" id="newSvcUrl" placeholder="…o URL de la imagen (https://)" aria-label="URL de la imagen del nuevo tratamiento" value="'+esc(nd.url)+'">'
    +'<button class="toggle" data-action="new-svc-image-url">Enlazar URL</button></div>'
    +(state.newSvcImageError?'<div class="img-error full" role="alert" style="grid-area:auto;grid-column:span 4">'+esc(state.newSvcImageError)+'</div>':'')
    +'</div><p style="margin-top:16px"><button class="btn btn-solid btn-sm" data-action="admin-add-service">Añadir a la carta</button></p></section>';
}
/* ---------- Backoffice: galería / carrusel de trabajos ---------- */
function galleryCategoryOptions(selected){
  return CATEGORIES.map(function(c){
    return '<option'+(selected===c?' selected':'')+'>'+esc(c)+'</option>';
  }).join('');
}
function galleryServiceOptions(selected){
  return '<option value=""'+(!selected?' selected':'')+'>Sin servicio enlazado</option>'
    +state.services.map(function(s){
      return '<option value="'+esc(s.id)+'"'+(selected===s.id?' selected':'')+'>'
        +esc(s.name)+(s.active?'':' (pausado)')+'</option>';
    }).join('');
}
function galleryImageToolsHtml(g){
  var pending=state.galleryPendingImage&&state.galleryPendingImage.slideId===g.id
    ? state.galleryPendingImage : null;
  if(pending){
    return '<div class="gal-pending"><img src="'+esc(pending.src)+'" alt="Vista previa de «'+esc(g.title)+'»">'
      +'<div class="p-txt"><strong>Vista previa · '+esc(pending.source)+'</strong>'
      +'<span>Así se verá en el carrusel público, con el mismo recorte panorámico. Aún no está guardada.</span></div>'
      +'<button class="btn btn-solid btn-sm" data-action="gallery-image-save" data-id="'+esc(g.id)+'">Guardar imagen</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="gallery-image-discard" data-id="'+esc(g.id)+'">Descartar</button></div>';
  }
  var isUrl=g.image&&/^https?:\/\//i.test(g.image);
  var status=g.image
    ? '<span class="img-status"><strong>Foto publicada</strong> · '+(isUrl?'enlazada por URL':'subida desde el panel')+'</span>'
    : '<span class="img-status"><strong>Panel de muestra</strong> · sin foto real todavía; sube o enlaza la foto de este trabajo</span>';
  var err=state.galleryImageError&&state.galleryImageError.id===g.id
    ? '<div class="img-error" role="alert">'+esc(state.galleryImageError.msg)+'</div>' : '';
  return '<div class="gal-img-tools">'+status
    +'<label class="file-btn">'+(g.image?'Cambiar foto':'Subir foto')
    +'<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-gallery-file="'+esc(g.id)+'" aria-label="Subir foto para '+esc(g.title)+'"></label>'
    +'<input type="url" id="galUrl-'+esc(g.id)+'" placeholder="…o pega la URL de una imagen (https://)" value="'+(isUrl?esc(g.image):'')+'" aria-label="URL de la foto de '+esc(g.title)+'">'
    +'<button class="toggle" data-action="gallery-image-url" data-id="'+esc(g.id)+'">Enlazar URL</button>'
    +(g.image?'<button class="link-btn danger" data-action="gallery-image-remove" data-id="'+esc(g.id)+'">Quitar foto</button>':'')
    +'</div>'+err;
}
function renderGaleriaPanel(){
  var settings=state.gallerySettings;
  var visibleCount=visibleGallerySlides().length;
  var intervalOptions=[3,5,7,10].map(function(v){
    return '<option value="'+v+'"'+(+settings.interval===v?' selected':'')+'>Cada '+v+' segundos</option>';
  }).join('');
  var settingsHtml='<section class="admin-block"><div class="head"><h3>Carrusel de trabajos realizados</h3>'
    +'<span class="live"><i></i>En vivo</span>'
    +'<span class="muted" style="font-size:13px">'+visibleCount+' de '+state.gallery.length+' diapositivas visibles en la web</span></div>'
    +'<p class="muted" style="font-size:13.5px;font-weight:300;line-height:1.65;margin-bottom:18px">'
    +'Este carrusel se muestra en la página principal, tras la portada y antes de la carta. '
    +'Las diapositivas marcadas como <strong>muestra</strong> son paneles abstractos de la marca, no fotos reales: '
    +'sustitúyelos por fotos de tus trabajos subiéndolas o enlazándolas por URL. '
    +'El orden, la visibilidad y los textos se reflejan al instante en el frontend; si no queda ninguna visible, la sección se oculta.</p>'
    +'<div class="gal-settings">'
    +'<div class="field" style="margin-top:0"><label for="galSettingsTitle">Título de la sección</label>'
    +'<input id="galSettingsTitle" maxlength="80" value="'+esc(settings.title)+'" data-admin="gallery-settings-title" aria-label="Título de la sección del carrusel"></div>'
    +'<div class="field" style="margin-top:0"><label>Avance automático</label>'
    +'<button type="button" class="toggle'+(settings.autoplay?'':' off')+'" data-action="gallery-autoplay-toggle" aria-pressed="'+!!settings.autoplay+'">'
    +(settings.autoplay?'Activado':'Desactivado')+'</button>'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Se pausa al pasar el ratón, tocar o enfocar el carrusel.</p></div>'
    +'<div class="field" style="margin-top:0"><label for="galSettingsInterval">Velocidad de avance</label>'
    +'<select id="galSettingsInterval" data-admin="gallery-settings-interval" aria-label="Velocidad de avance automático">'+intervalOptions+'</select></div>'
    +'</div></section>';

  var d=state.newGalleryDraft;
  var newImg=state.newGalleryImage
    ? '<img src="'+esc(state.newGalleryImage)+'" alt="Vista previa de la foto de la nueva diapositiva">'
      +'<span class="img-status"><strong>Foto lista</strong> · se publicará al añadir la diapositiva</span>'
      +'<button class="link-btn danger" data-action="new-gallery-image-remove">Quitar</button>'
    : '<span class="img-status">Foto del trabajo (opcional): súbela o enlázala por URL. Sin foto se mostrará un panel de muestra editable.</span>';
  var addHtml='<section class="admin-block"><div class="head"><h3>Añadir diapositiva</h3></div>'
    +'<div class="gal-fields">'
    +'<div class="field"><label for="galNewTitle">Título del trabajo</label>'
    +'<input id="galNewTitle" maxlength="90" placeholder="Ej.: Francesa perlada" value="'+esc(d.title)+'"></div>'
    +'<div class="field"><label for="galNewCategory">Categoría</label>'
    +'<select id="galNewCategory">'+galleryCategoryOptions(d.category)+'</select></div>'
    +'<div class="field"><label for="galNewService">Servicio enlazado (opcional)</label>'
    +'<select id="galNewService">'+galleryServiceOptions(d.serviceId)+'</select>'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Si lo enlazas, la diapositiva mostrará «Reservar este tratamiento» con ese servicio preseleccionado.</p></div>'
    +'<div class="field"><label for="galNewAlt">Texto alternativo</label>'
    +'<input id="galNewAlt" maxlength="160" placeholder="Describe la foto para accesibilidad" value="'+esc(d.alt)+'"></div>'
    +'<div class="gal-new-img full">'+newImg
    +'<label class="file-btn">'+(state.newGalleryImage?'Cambiar foto':'Subir foto')
    +'<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-new-gallery-file="1" aria-label="Subir foto de la nueva diapositiva"></label>'
    +'<input type="url" id="galNewUrl" placeholder="…o URL de la imagen (https://)" value="'+esc(d.url)+'" aria-label="URL de la foto de la nueva diapositiva">'
    +'<button class="toggle" data-action="new-gallery-image-url">Enlazar URL</button></div>'
    +(state.newGalleryImageError?'<div class="img-error full" role="alert">'+esc(state.newGalleryImageError)+'</div>':'')
    +'</div>'
    +'<div class="closure-actions"><button class="btn btn-solid btn-sm" data-action="gallery-add">Añadir al carrusel</button>'
    +'<button type="button" class="toggle'+(d.visible?'':' off')+'" data-action="gallery-new-visible" aria-pressed="'+!!d.visible+'">'
    +(d.visible?'Visible al añadirla':'Oculta al añadirla')+'</button></div></section>';

  var items=state.gallery.map(function(g,i){
    var isSample=g.sample||!g.image;
    var del=state.galleryDeleteId===g.id
      ? '<span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="font-size:13.5px">¿Eliminar «'+esc(g.title)+'» del carrusel?</span>'
        +'<button class="btn btn-solid btn-sm" data-action="gallery-delete-yes" data-id="'+esc(g.id)+'">Sí, eliminar</button>'
        +'<button class="btn btn-ghost btn-sm" data-action="gallery-delete-no">No</button></span>'
      : '<button class="link-btn danger" data-action="gallery-delete-ask" data-id="'+esc(g.id)+'">Eliminar</button>';
    return '<article class="gal-admin-item'+(g.visible?'':' is-hidden-slide')+'" data-gallery-row="'+esc(g.id)+'">'
      +'<div class="gal-thumb" aria-hidden="true">'+galleryArtFor(g.category,g.id+'thumb')
      +(g.image?'<img src="'+esc(g.image)+'" alt="" loading="lazy" onerror="this.remove()">':'')
      +(isSample?'<span class="gal-sample-tag">Muestra</span>':'')
      +'<span class="gal-order">'+(i+1)+' / '+state.gallery.length+'</span></div>'
      +'<div class="gal-admin-main">'
      +'<div class="gal-admin-head">'
      +'<span class="gal-drag" draggable="true" data-gallery-drag="'+esc(g.id)+'" title="Arrastra para reordenar" aria-hidden="true">↕ Arrastrar</span>'
      +'<span class="pill '+(g.visible?'pill-gal-visible':'pill-gal-hidden')+'">'+(g.visible?'Visible':'Oculta')+'</span>'
      +(isSample?'<span class="pill pill-gal-sample">Muestra editable</span>':'')
      +'</div>'
      +'<div class="gal-fields">'
      +'<div class="field"><label>Título</label><input maxlength="90" value="'+esc(g.title)+'" data-admin="gallery-slide-title" data-id="'+esc(g.id)+'" aria-label="Título de la diapositiva '+(i+1)+'"></div>'
      +'<div class="field"><label>Categoría</label><select data-admin="gallery-slide-category" data-id="'+esc(g.id)+'" aria-label="Categoría de '+esc(g.title)+'">'+galleryCategoryOptions(g.category)+'</select></div>'
      +'<div class="field"><label>Servicio enlazado</label><select data-admin="gallery-slide-service" data-id="'+esc(g.id)+'" aria-label="Servicio enlazado a '+esc(g.title)+'">'+galleryServiceOptions(g.serviceId)+'</select></div>'
      +'<div class="field"><label>Texto alternativo</label><input maxlength="160" value="'+esc(g.alt)+'" data-admin="gallery-slide-alt" data-id="'+esc(g.id)+'" aria-label="Texto alternativo de '+esc(g.title)+'"></div>'
      +'</div>'
      +galleryImageToolsHtml(g)
      +'<div class="gal-admin-actions">'
      +'<button class="toggle" data-action="gallery-move" data-dir="-1" data-id="'+esc(g.id)+'" '+(i===0?'disabled':'')+' aria-label="Subir «'+esc(g.title)+'»">↑ Subir</button>'
      +'<button class="toggle" data-action="gallery-move" data-dir="1" data-id="'+esc(g.id)+'" '+(i===state.gallery.length-1?'disabled':'')+' aria-label="Bajar «'+esc(g.title)+'»">↓ Bajar</button>'
      +'<button class="toggle'+(g.visible?'':' off')+'" data-action="gallery-toggle-visible" data-id="'+esc(g.id)+'" aria-pressed="'+!!g.visible+'">'
      +(g.visible?'Ocultar':'Mostrar')+'</button>'
      +'<span class="spacer"></span>'+del
      +'</div></div></article>';
  }).join('');
  var listHtml='<section class="admin-block"><div class="head"><h3>Diapositivas</h3>'
    +'<span class="muted" style="font-size:13px">Miniatura en el mismo recorte del carrusel · arrastra o usa Subir/Bajar para reordenar</span></div>'
    +(state.gallery.length
      ? (visibleCount?'':'<p class="demo-note" style="margin:0 0 16px">Todas las diapositivas están ocultas: la sección «'+esc(settings.title)+'» no se muestra en la web hasta que muestres alguna.</p>')
        +'<div class="gal-admin-list">'+items+'</div>'
      : '<p class="muted" style="font-weight:300;line-height:1.65">Todavía no hay diapositivas y la sección no se muestra en la web. Añade la primera arriba.</p>')
    +'</section>';
  return settingsHtml+addHtml+listHtml;
}
function renderComplementosPanel(){
  var extraRows=state.extras.map(function(e){
    var del = state.deleteExtraTarget===e.id
      ? '<span style="display:flex;gap:6px"><button class="btn btn-solid btn-sm" data-action="admin-del-extra-yes" data-id="'+esc(e.id)+'">Eliminar</button><button class="btn btn-ghost btn-sm" data-action="admin-del-cancel">No</button></span>'
      : '<button class="icon-btn" data-action="admin-del-extra" data-id="'+esc(e.id)+'" aria-label="Eliminar '+esc(e.name)+'">✕</button>';
    return '<div class="admin-row extra-row">'
      +'<div class="name-cell"><input value="'+esc(e.name)+'" data-admin="extra-name" data-id="'+esc(e.id)+'" aria-label="Nombre del complemento"><div class="cat">'+esc(e.group)+'</div></div>'
      +'<input type="number" step="0.5" min="0" value="'+e.price+'" data-admin="extra-price" data-id="'+esc(e.id)+'" aria-label="Precio en euros">'
      +'<input type="number" step="1" min="1" value="'+e.duration+'" data-admin="extra-duration" data-id="'+esc(e.id)+'" aria-label="Duración en minutos">'
      +del+'</div>';
  }).join('');
  return '<section class="admin-block"><div class="head"><h3>Complementos</h3><span class="live"><i></i>En vivo</span>'
    +'<span class="muted" style="font-size:13px">Nail art y extras · precio (€) · duración (min)</span></div>'+extraRows
    +'<div class="add-grid" style="margin-top:20px">'
    +'<input id="newExtraName" placeholder="Nombre del complemento" aria-label="Nombre del nuevo complemento">'
    +'<select id="newExtraGroup" aria-label="Grupo"><option>Nail Art</option><option>Extras</option></select>'
    +'<input id="newExtraPrice" type="number" step="0.5" min="0" placeholder="Precio €" aria-label="Precio en euros">'
    +'<input id="newExtraDur" type="number" step="1" min="1" placeholder="Minutos" aria-label="Duración en minutos">'
    +'</div><p style="margin-top:16px"><button class="btn btn-solid btn-sm" data-action="admin-add-extra">Añadir complemento</button></p></section>';
}
function closureAffected(start,end){
  return sortedBookings(state.bookings.filter(function(b){
    return b.status==='confirmada'&&b.date>=start&&b.date<=end;
  }));
}
function renderClosuresSection(){
  var d=state.closureDraft;
  var editing=!!state.closureEditingId;
  var reasonOptions=['Vacaciones','Festivo','Otro'].map(function(r){
    return '<option'+(d.reason===r?' selected':'')+'>'+r+'</option>';
  }).join('');
  var pendingHtml='';
  if(state.closurePending){
    var aff=state.closurePending.affected;
    pendingHtml='<div class="closure-warning" role="alert"><h4>Hay '+aff.length+' cita'+(aff.length===1?'':'s')
      +' confirmada'+(aff.length===1?'':'s')+' dentro de este cierre</h4>'
      +'<p>El cierre se guardará sin cancelarlas: quedarán visibles en la Agenda para que decidas si reasignarlas o cancelarlas. '
      +'Mientras tanto, esos días no aceptarán reservas nuevas.</p><ul>'
      +aff.map(function(b){
        return '<li>'+esc(longDate(b.date))+' · '+esc(b.time)+' · '+esc(b.nombre)+' · '+esc(b.serviceName)+' ('+esc(b.id)+')</li>';
      }).join('')
      +'</ul><div class="closure-actions" style="margin-top:12px">'
      +'<button class="btn btn-solid btn-sm" data-action="closure-save-anyway">Guardar cierre de todas formas</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="closure-pending-cancel">Revisar antes de guardar</button></div></div>';
  }
  var sorted=state.closures.slice().sort(function(a,b){return a.start.localeCompare(b.start);});
  var list=sorted.length?sorted.map(function(c){
    var st=closureStatus(c);
    var pillCls=st==='en curso'?'pill-live':st==='pasado'?'pill-past':'pill-closure';
    var aff=closureAffected(c.start,c.end).length;
    var actions=state.closureDeleteId===c.id
      ? '<span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span style="font-size:13.5px">¿Eliminar este cierre? Los días volverán a aceptar reservas.</span>'
        +'<button class="btn btn-solid btn-sm" data-action="closure-delete-yes" data-id="'+esc(c.id)+'">Sí, eliminar</button>'
        +'<button class="btn btn-ghost btn-sm" data-action="closure-delete-no">No</button></span>'
      : '<button class="btn btn-ghost btn-sm" data-action="closure-edit" data-id="'+esc(c.id)+'">Editar</button>'
        +'<button class="link-btn danger" data-action="closure-delete-ask" data-id="'+esc(c.id)+'">Eliminar</button>';
    return '<div class="closure-item'+(st==='pasado'?' is-past':'')+'">'
      +'<div class="c-main"><strong>'+esc(closureRangeText(c))+'</strong> '
      +'<span class="pill '+pillCls+'">'+esc(st)+'</span>'
      +'<span>'+esc(closureLabel(c))+' · '+closureDays(c)+' día'+(closureDays(c)===1?'':'s')
      +(aff?' · '+aff+' cita'+(aff===1?'':'s')+' confirmada'+(aff===1?'':'s')+' dentro del cierre':'')
      +'</span></div>'+actions+'</div>';
  }).join('')
  : '<p class="muted" style="font-weight:300;line-height:1.65">Todavía no hay cierres. Añade el primero arriba: un festivo suelto o el tramo completo de vacaciones.</p>';
  return '<section class="admin-block"><div class="head"><h3>Cierres · vacaciones y festivos</h3><span class="live"><i></i>En vivo</span></div>'
    +'<p class="muted" style="font-size:13.5px;font-weight:300;line-height:1.65;margin-bottom:18px">Cierra un solo día o un tramo de días. '
    +'Esos días quedan bloqueados al momento en la reserva en línea, en la Agenda y al reprogramar: no se ofrecen huecos ni se pueden asignar citas nuevas.</p>'
    +'<div class="closure-form">'
    +'<div class="field" style="margin-top:0"><label for="closureStart">Fecha de inicio</label>'
    +'<input id="closureStart" type="date" value="'+esc(d.start)+'"></div>'
    +'<div class="field" style="margin-top:0"><label for="closureEnd">Fecha de fin (opcional)</label>'
    +'<input id="closureEnd" type="date" value="'+esc(d.end)+'"></div>'
    +'<div class="field" style="margin-top:0"><label for="closureReason">Motivo</label>'
    +'<select id="closureReason">'+reasonOptions+'</select></div>'
    +'<div class="field full"><label for="closureNote">Nota (opcional)</label>'
    +'<input id="closureNote" maxlength="120" placeholder="Ej.: vacaciones de verano, festivo local…" value="'+esc(d.note)+'">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Para cerrar un solo día, deja la fecha de fin vacía o pon la misma que la de inicio. El motivo y la nota se muestran a las clientas al intentar reservar.</p></div>'
    +'</div>'
    +(state.closureError?'<p class="form-error" role="alert">'+esc(state.closureError)+'</p>':'')
    +pendingHtml
    +'<div class="closure-actions">'
    +'<button class="btn btn-solid btn-sm" data-action="closure-save">'+(editing?'Guardar cambios del cierre':'Añadir cierre')+'</button>'
    +(editing?'<button class="btn btn-ghost btn-sm" data-action="closure-edit-cancel">Cancelar edición</button>':'')
    +'</div>'
    +'<p class="group-title">Cierres guardados ('+sorted.length+')</p>'
    +'<div class="closure-list">'+list+'</div></section>';
}
function renderHorarioPanel(){
  var dayOrder=[1,2,3,4,5,6,0];
  var dayBtns=dayOrder.map(function(d){
    var on=state.avail.days.indexOf(d)!==-1;
    return '<button type="button" class="'+(on?'on':'')+'" data-action="admin-day" data-day="'+d+'" aria-pressed="'+on+'" title="'+DAYS_LARGOS[d]+'">'+DAYS_CORTOS[d]+'</button>';
  }).join('');
  var slotOptions=[30,45,60,90].map(function(v){
    return '<option value="'+v+'"'+(+state.avail.slot===v?' selected':'')+'>Cada '+v+' min</option>';
  }).join('');
  return '<section class="admin-block"><div class="head"><h3>Horario y disponibilidad</h3><span class="live"><i></i>En vivo</span></div>'
    +'<div class="sched-grid">'
    +'<div class="field" style="margin:0"><label for="availOpen">Apertura</label><input id="availOpen" type="time" value="'+esc(state.avail.open)+'" data-admin="avail-open"></div>'
    +'<div class="field" style="margin:0"><label for="availClose">Cierre</label><input id="availClose" type="time" value="'+esc(state.avail.close)+'" data-admin="avail-close"></div>'
    +'<div class="field" style="margin:0"><label for="availSlot">Intervalo entre inicios</label><select id="availSlot" data-admin="avail-slot">'+slotOptions+'</select></div>'
    +'</div>'
    +'<div class="field"><label>Días abiertos</label><div class="day-toggles">'+dayBtns+'</div>'
    +'<p class="muted" style="font-size:13px;margin-top:10px;font-weight:300">'+esc(scheduleText())+'.</p>'
    +'<p class="muted" style="font-size:13px;margin-top:6px;font-weight:300">La Agenda y la reserva en línea usan este horario para calcular los huecos libres.</p></div></section>'
    +renderBookingPolicySection()
    +renderClosuresSection();
}

function renderBookingPolicySection(){
  var pol=bookingPolicy();
  return '<section class="admin-block"><div class="head"><h3>Política de cambios y cancelaciones</h3><span class="live"><i></i>En vivo</span></div>'
    +'<p class="muted" style="font-size:13.5px;font-weight:300;line-height:1.65;margin-bottom:18px">'
    +'Define con cuánta antelación puede una clienta reprogramar o cancelar desde «Mis citas». '
    +'El texto se le muestra antes de confirmar el cambio. No se aplica ninguna penalización económica automática: '
    +'si está dentro del plazo, la web le pedirá contactar con el estudio.</p>'
    +'<div class="closure-form">'
    +'<div class="field" style="margin-top:0"><label for="policyHours">Antelación mínima (horas)</label>'
    +'<input id="policyHours" type="number" min="0" max="720" step="1" value="'+pol.minNoticeHours+'" data-admin="booking-policy-hours" aria-label="Antelación mínima en horas">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Valor inicial prudente: 24 h. Pon 0 si permites cambios hasta el inicio.</p></div>'
    +'<div class="field full" style="margin-top:0"><label for="policyText">Texto que verá la clienta</label>'
    +'<textarea id="policyText" rows="3" maxlength="1000" data-admin="booking-policy-text" aria-label="Texto de la política de cambios">'+esc(pol.text)+'</textarea></div>'
    +'</div>'+policyNoticeHtml('admin-preview')+'</section>';
}

/* ---------- Backoffice: usuarias ---------- */
function activeAdmins(){
  return state.users.filter(function(u){ return u.role==='admin'&&u.active!==false; });
}
function userRoleLabel(u){ return u.role==='admin'?'Administración':'Clienta'; }
function userMatchesQuery(u,q){
  if(!q) return true;
  var hay=(u.nombre+' '+u.email+' '+u.telefono+' '+fmtPhone(u.telefono)+' '
    +userRoleLabel(u)+' '+(u.active===false?'inactiva':'activa')).toLowerCase();
  return hay.indexOf(q.toLowerCase())!==-1;
}
function userFormFieldsHtml(prefix,u,isNew){
  var role=u?u.role:'client';
  return '<div class="user-form">'
    +'<div class="field" style="margin-top:0"><label for="'+prefix+'Name">Nombre completo</label>'
    +'<input id="'+prefix+'Name" autocomplete="off" value="'+esc(u?u.nombre:'')+'" placeholder="Nombre y apellidos"></div>'
    +'<div class="field" style="margin-top:0"><label for="'+prefix+'Phone">Teléfono</label>'
    +'<input id="'+prefix+'Phone" type="tel" inputmode="tel" autocomplete="off" value="'+esc(u?fmtPhone(u.telefono):'')+'" placeholder="600 000 000"></div>'
    +'<div class="field"><label for="'+prefix+'Email">Correo electrónico</label>'
    +'<input id="'+prefix+'Email" type="email" inputmode="email" autocomplete="off" value="'+esc(u?u.email:'')+'" placeholder="tu@correo.es"></div>'
    +'<div class="field"><label for="'+prefix+'Role">Rol</label>'
    +'<select id="'+prefix+'Role">'
    +'<option value="client"'+(role==='client'?' selected':'')+'>Clienta</option>'
    +'<option value="admin"'+(role==='admin'?' selected':'')+'>Administración</option>'
    +'</select></div>'
    +(isNew?'':'<div class="field"><label for="'+prefix+'Active">Estado</label>'
      +'<select id="'+prefix+'Active">'
      +'<option value="1"'+(u.active!==false?' selected':'')+'>Activa</option>'
      +'<option value="0"'+(u.active===false?' selected':'')+'>Inactiva</option>'
      +'</select></div>')
    +'<div class="field'+(isNew?'':'')+'"><label for="'+prefix+'Password">'
    +(isNew?'Contraseña inicial (opcional)':'Restablecer contraseña (opcional)')+'</label>'
    +'<input id="'+prefix+'Password" type="password" autocomplete="new-password" placeholder="'
    +(isNew?'Mínimo 8 caracteres, o déjala vacía':'Nueva contraseña, mínimo 8 caracteres')+'">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">'
    +(isNew
      ? (isReal()?'Si la dejas vacía, la usuaria podrá crearla con «¿Has olvidado tu contraseña?».'
                 :'Si la dejas vacía, en esta demo la usuaria no podrá iniciar sesión hasta que le pongas una.')
      : 'Déjalo vacío para no cambiarla.')
    +'</p></div>'
    +'</div>';
}
function userItemHtml(u){
  var editing=state.userEditingId===u.id;
  var deleting=state.userDeleteId===u.id;
  var html='<div class="user-item"><div class="u-head"><div class="u-who">'
    +'<strong>'+esc(u.nombre||'Sin nombre')+' '
    +'<span class="pill '+(u.role==='admin'?'pill-role-admin':'pill-role-client')+'">'+userRoleLabel(u)+'</span> '
    +'<span class="pill '+(u.active===false?'pill-user-off':'pill-user-on')+'">'
    +(u.active===false?'Inactiva':'Activa')+'</span></strong>'
    +'<span>'+esc(fmtPhone(u.telefono)||'Sin teléfono')+' · '+esc(u.email)+'</span>'
    +'<span>Alta: '+esc(fmtDateTime(u.created))+'</span></div>'
    +'<div class="u-acts">'
    +(editing?'':'<button class="btn btn-ghost btn-sm" data-action="user-edit" data-id="'+esc(u.id)+'">Editar</button>')
    +(deleting?'':'<button class="btn btn-ghost btn-sm" data-action="user-delete-ask" data-id="'+esc(u.id)+'">Eliminar</button>')
    +'</div></div>';
  if(deleting){
    html+='<div class="confirm-line" style="margin-top:14px"><span>¿Eliminar la cuenta de '
      +esc(u.nombre||u.email)+'? Sus citas pasadas se conservan en la agenda.</span>'
      +'<button class="btn btn-solid btn-sm" data-action="user-delete-yes" data-id="'+esc(u.id)+'">Sí, eliminar</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="user-delete-no">No</button></div>';
  }
  if(editing){
    html+='<div style="margin-top:16px">'+userFormFieldsHtml('ue',u,false)
      +'<div class="closure-actions">'
      +'<button class="btn btn-solid btn-sm" data-action="user-save" data-id="'+esc(u.id)+'">Guardar cambios</button>'
      +'<button class="btn btn-ghost btn-sm" data-action="user-edit-cancel">Cancelar</button>'
      +'</div></div>';
  }
  return html+'</div>';
}
function userListHtml(){
  var list=state.users.filter(function(u){ return userMatchesQuery(u,state.userQuery.trim()); })
    .slice().sort(function(a,b){
      if(a.role!==b.role) return a.role==='admin'?-1:1;
      return String(a.nombre).localeCompare(String(b.nombre),'es');
    });
  if(!list.length)
    return '<div class="agenda-empty"><h4>Sin usuarias que mostrar</h4><p>'
      +(state.users.length?'Ninguna coincide con esa búsqueda.'
        :'Todavía no hay cuentas. Crea la primera con el formulario de arriba.')
      +'</p></div>';
  return '<div class="user-list">'+list.map(userItemHtml).join('')+'</div>';
}
function renderUsuariasPanel(){
  return '<section class="admin-block"><div class="head"><h3>Usuarias</h3>'
    +'<span class="live"><i></i>'+state.users.length+' cuentas</span></div>'
    +'<p class="muted" style="font-weight:300;line-height:1.65;margin-bottom:16px">'
    +'Cuentas de clientas y de administración. '
    +(isReal()
      ? 'Los cambios se guardan en el servidor; una contraseña nueva solo viaja al guardar y nunca se muestra.'
      : 'En esta demo las cuentas viven solo en este navegador.')
    +'</p>'
    +'<div class="agenda-filters"><input id="userSearch" type="search" '
    +'placeholder="Buscar por nombre, teléfono, correo o rol…" aria-label="Buscar usuarias" '
    +'value="'+esc(state.userQuery)+'" style="flex:1;min-width:220px"></div>'
    +'<div id="userList">'+userListHtml()+'</div>'
    +'<p class="group-title">Crear usuaria</p>'
    +userFormFieldsHtml('nu',null,true)
    +'<div class="closure-actions"><button class="btn btn-solid btn-sm" data-action="user-create">Crear usuaria</button></div>'
    +'</section>';
}
/* Lee y valida un formulario de usuaria; devuelve null y avisa si algo falla
   (sin re-render, para no perder lo escrito). */
function readUserForm(prefix,selfId){
  var get=function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
  var nombre=get(prefix+'Name').replace(/\s+/g,' ');
  var telefono=get(prefix+'Phone');
  var email=normalizeEmail(get(prefix+'Email'));
  var role=get(prefix+'Role')==='admin'?'admin':'client';
  var password=document.getElementById(prefix+'Password')
    ?document.getElementById(prefix+'Password').value:'';
  if(nombre.length<2){ toast('Escribe el nombre completo de la usuaria.'); return null; }
  if(!validPhone(telefono)){ toast('Escribe un teléfono válido, por ejemplo 600 000 000.'); return null; }
  if(!validEmail(email)){ toast('Escribe un correo electrónico válido.'); return null; }
  var emailOwner=userByEmail(email);
  if(emailOwner&&emailOwner.id!==selfId){ toast('Ya existe una cuenta con ese correo.'); return null; }
  var phoneOwner=userByPhone(telefono);
  if(phoneOwner&&phoneOwner.id!==selfId){ toast('Ya existe una cuenta con ese teléfono.'); return null; }
  if(password&&password.length<8){ toast('La contraseña debe tener al menos 8 caracteres.'); return null; }
  return {nombre:nombre,telefono:normalizePhone(telefono),email:email,
    role:role,password:password};
}
function applyUserPassword(user,password,done){
  if(!password){ done(); return; }
  if(isReal()){ user.newPassword=password; done(); return; }
  var salt=randomSalt();
  hashPassword(password,salt).then(function(r){
    user.salt=salt; user.hash=r.hash; user.algo=r.algo;
    delete user.newPassword;
    done();
  });
}
function createUserFromForm(){
  var data=readUserForm('nu',null);
  if(!data) return;
  var prefs=defaultPrefs();
  var user={id:uid('usr').toLowerCase(),nombre:data.nombre,telefono:data.telefono,
    email:data.email,salt:'',hash:'',algo:'demo',created:Date.now(),
    role:data.role,active:true,prefs:prefs,
    consent:{privacidad:true,recordatorios:true,at:Date.now()}};
  state.users.push(user);
  applyUserPassword(user,data.password,function(){
    saveAll(); renderKeepScroll();
    toast('Usuaria creada: '+user.nombre+' ('+userRoleLabel(user).toLowerCase()+')');
  });
}
function saveUserFromForm(id){
  var user=userById(id);
  if(!user) return;
  var data=readUserForm('ue',id);
  if(!data) return;
  var activeEl=document.getElementById('ueActive');
  var active=!activeEl||activeEl.value==='1';
  var me=currentUser();
  if(isReal()&&me&&me.id===id&&(data.role!==user.role||active!==user.active)){
    toast('No puedes cambiar tu propio rol ni desactivar tu cuenta de administración.');
    return;
  }
  if(isReal()&&me&&me.id===id&&data.password){
    toast('Tu propia contraseña se cambia desde «Mi cuenta», no desde Usuarias.');
    return;
  }
  var losesAdmin=user.role==='admin'&&user.active!==false
    &&(data.role!=='admin'||!active);
  if(losesAdmin&&activeAdmins().length<=1){
    toast('Debe quedar al menos una cuenta de administración activa.');
    return;
  }
  user.nombre=data.nombre; user.telefono=data.telefono; user.email=data.email;
  user.role=data.role; user.active=active;
  state.userEditingId=null;
  applyUserPassword(user,data.password,function(){
    saveAll(); renderKeepScroll();
    toast('Usuaria actualizada: '+user.nombre
      +(data.password?' · contraseña restablecida':''));
  });
}
function deleteUser(id){
  var user=userById(id);
  if(!user) return;
  var me=currentUser();
  if(me&&me.id===id){
    toast(isReal()
      ? 'No puedes eliminar tu propia cuenta desde el backoffice.'
      : 'No puedes eliminar la cuenta con la que has iniciado sesión.');
    state.userDeleteId=null; renderKeepScroll(); return;
  }
  if(user.role==='admin'&&user.active!==false&&activeAdmins().length<=1){
    toast('Debe quedar al menos una cuenta de administración activa.');
    state.userDeleteId=null; renderKeepScroll(); return;
  }
  state.users=state.users.filter(function(u){ return u.id!==id; });
  state.userDeleteId=null;
  if(state.userEditingId===id) state.userEditingId=null;
  saveAll(); renderKeepScroll();
  toast('Cuenta eliminada: '+user.nombre);
}

/* ---------- Mi cuenta: borrar mi cuenta ---------- */
function deleteAccountHtml(){
  var confirm=state.accountDeleteConfirm;
  return '<section class="danger-zone"><h3>Borrar mi cuenta</h3>'
    +'<p>'+(isReal()
      ? 'Elimina tu cuenta del servidor de forma definitiva. Esta acción no se puede deshacer.'
      : 'Elimina tu cuenta y tus citas de este navegador de forma definitiva. Esta acción no se puede deshacer.')
    +'</p>'
    +'<div class="field" style="max-width:360px"><label for="pfDeletePass">Tu contraseña</label>'
    +'<div class="pw-wrap"><input id="pfDeletePass" type="password" autocomplete="current-password" '
    +'placeholder="Escribe tu contraseña para confirmar">'
    +'<button type="button" class="pw-toggle" data-action="pw-toggle" data-target="pfDeletePass">Mostrar</button></div></div>'
    +(confirm
      ? '<div class="confirm-line"><span>¿Seguro? Se borrará tu cuenta y no podrás recuperarla.</span>'
        +'<button class="btn btn-danger btn-sm" data-action="account-delete-yes">Sí, borrar mi cuenta</button>'
        +'<button class="btn btn-ghost btn-sm" data-action="account-delete-no">No, conservarla</button></div>'
      : '<p style="margin-top:14px"><button class="btn btn-danger btn-sm" data-action="account-delete-ask">Borrar mi cuenta</button></p>')
    +'</section>';
}
function deleteMyAccount(){
  var user=currentUser();
  if(!user) return;
  var passEl=document.getElementById('pfDeletePass');
  var password=passEl?passEl.value:'';
  if(!password){
    state.profileError='Escribe tu contraseña para borrar tu cuenta.';
    state.profileMsg=''; renderKeepScroll(); return;
  }
  if(isReal()){
    apiFetch('api/auth/account',{method:'DELETE',body:{password:password}})
      .then(function(r){
        if(!r.ok){
          state.profileError=apiMessage(r,'No se pudo borrar la cuenta. Revisa tu contraseña.');
          state.profileMsg=''; renderKeepScroll(); return;
        }
        state.accountDeleteConfirm=false;
        reloadBootstrap(false).then(function(){
          go('home');
          toast('Tu cuenta ha sido eliminada. Gracias por tu confianza.');
        });
      }).catch(function(){
        state.profileError='Sin conexión con el servidor: tu cuenta no se ha borrado.';
        renderKeepScroll();
      });
    return;
  }
  verifyPassword(user,password).then(function(ok){
    if(!ok){
      state.profileError='La contraseña no coincide.';
      state.profileMsg=''; renderKeepScroll(); return;
    }
    var mine=ownBookings(user).map(function(b){ return b.id; });
    state.bookings=state.bookings.filter(function(b){ return b.userId!==user.id; });
    state.reminders=state.reminders.filter(function(r){
      return r.userId!==user.id&&mine.indexOf(r.bookingId)===-1;
    });
    state.notifications=state.notifications.filter(function(n){ return n.userId!==user.id; });
    state.users=state.users.filter(function(u){ return u.id!==user.id; });
    state.accountDeleteConfirm=false;
    setSession(null);
    saveAll();
    go('home');
    toast('Tu cuenta ha sido eliminada de este navegador.');
  });
}

function renderAdmin(){
  refreshUnlocked();
  if(!state.unlocked){
    var gateIcon='<div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>';
    if(isReal()){
      var me=currentUser();
      return '<div class="wrap"><div class="admin-gate-card">'+gateIcon
        +'<p class="eyebrow">Modo administración</p><h2>Acceso restringido</h2>'
        +'<p>La administración entra con su cuenta: inicia sesión con el correo y la contraseña '
        +'de administración del estudio para gestionar la agenda, las estadísticas, las usuarias y la carta.</p>'
        +(me?'<p class="admin-gate-note">Ahora mismo has iniciado sesión como '+esc(me.nombre)
          +' ('+esc(me.email)+'), que no es una cuenta de administración.</p>':'')
        +'<button class="btn btn-solid" data-action="admin-login">Iniciar sesión como administración</button>'
        +'<p class="admin-gate-note">Acceso solo para la administración del estudio.</p>'
        +'</div></div>';
    }
    return '<div class="wrap"><div class="admin-gate-card">'+gateIcon
      +'<p class="eyebrow">Modo administración</p><h2>Backoffice de demostración</h2>'
      +'<p>Estás en la versión de demostración pública: puedes entrar a curiosear la agenda, '
      +'las estadísticas, las usuarias y la carta. Todo lo que cambies se guarda solo en este navegador.</p>'
      +'<button class="btn btn-solid" data-action="demo-admin-enter">Entrar al backoffice de demostración</button>'
      +'<p class="admin-gate-note">Sin contraseña: en la web real del estudio la administración entra con su cuenta.</p>'
      +'</div></div>';
  }
  var todayIso=isoOf(new Date());
  var todayCount=state.bookings.filter(function(b){return b.status==='confirmada'&&b.date===todayIso;}).length;
  var unreadCount=unreadNotifCount();
  var tabs=ADMIN_TABS.map(function(t){
    var active=state.adminTab===t[0];
    var remCount=state.reminders.filter(function(r){return r.estado==='programado'||r.estado==='pendiente';}).length;
    var pendCount=pendientesCobro().length;
    var badge=(t[0]==='estadisticas'&&pendCount)?'<span class="badge" aria-label="'+pendCount+(pendCount===1?' cobro pendiente de asignar':' cobros pendientes de asignar')+'">'+pendCount+'</span>'
      :(t[0]==='notificaciones'&&unreadCount)?'<span class="badge" aria-label="'+unreadCount+(unreadCount===1?' notificación sin leer':' notificaciones sin leer')+'">'+unreadCount+'</span>'
      :(t[0]==='agenda'&&todayCount)?'<span class="badge" aria-label="'+todayCount+' citas hoy">'+todayCount+'</span>'
      :(t[0]==='recordatorios'&&remCount)?'<span class="badge" aria-label="'+remCount+' recordatorios en cola">'+remCount+'</span>'
      :(t[0]==='galeria'&&visibleGallerySlides().length)?'<span class="badge" aria-label="'+visibleGallerySlides().length+' diapositivas visibles en el carrusel">'+visibleGallerySlides().length+'</span>'
      :(t[0]==='usuarias'&&state.users.length)?'<span class="badge" aria-label="'+state.users.length+' cuentas">'+state.users.length+'</span>':'';
    return '<button type="button" role="tab" id="tab-'+t[0]+'" class="admin-tab" data-action="admin-tab" data-tab="'+t[0]+'" '
      +'aria-selected="'+active+'" aria-controls="panel-'+t[0]+'" tabindex="'+(active?'0':'-1')+'">'+t[1]+badge+'</button>';
  }).join('');
  var panel='';
  if(state.adminTab==='agenda') panel=renderAgendaPanel();
  else if(state.adminTab==='estadisticas') panel=renderEstadisticasPanel();
  else if(state.adminTab==='notificaciones') panel=renderNotificacionesPanel();
  else if(state.adminTab==='recordatorios') panel=renderRecordatoriosPanel();
  else if(state.adminTab==='servicios') panel=renderServiciosPanel();
  else if(state.adminTab==='galeria') panel=renderGaleriaPanel();
  else if(state.adminTab==='usuarias') panel=renderUsuariasPanel();
  else if(state.adminTab==='complementos') panel=renderComplementosPanel();
  else if(state.adminTab==='horario') panel=renderHorarioPanel();
  else panel=renderResumenPanel();
  return '<div class="wrap">'
    +'<div class="admin-head"><div><p class="eyebrow">Backoffice</p><h1>Gestión del estudio</h1>'
    +'<p class="muted" style="font-weight:300;margin-top:6px">Tu agenda personal y la carta pública, organizadas por pestañas. Cada cambio se refleja al instante.</p></div>'
    +'<div class="admin-head-actions"><span class="sync-status" role="status">'
    +(isReal()
      ? 'Última sincronización: '+(state.lastSyncAt?esc(fmtDateTime(state.lastSyncAt)):'—')
      : 'Demostración: guardado en este navegador'+(state.lastSyncAt?' · '+esc(fmtDateTime(state.lastSyncAt)):''))
    +'</span><button class="btn btn-ghost btn-sm" data-action="admin-logout">Cerrar sesión</button></div></div>'
    +(state.syncConflict
      ? '<div class="sync-conflict" role="alert"><strong>Hay cambios más recientes en el servidor.</strong> '
        +esc(state.syncConflict)
        +' <button class="btn btn-solid btn-sm" data-action="sync-reload">Recargar datos y revisar</button></div>'
      : '')
    +(state.adminMsg?'<p class="hint" style="margin-bottom:18px">'+esc(state.adminMsg)+'</p>':'')
    +'<div class="admin-tabs" role="tablist" aria-label="Secciones del panel de administración">'+tabs+'</div>'
    +'<div class="admin-panel" role="tabpanel" id="panel-'+state.adminTab+'" aria-labelledby="tab-'+state.adminTab+'" tabindex="0">'
    +panel+'</div></div>';
}

function renderFooter(){
  refreshUnlocked();
  var access='';
  if(state.view!=='admin'){
    access=state.unlocked
      ? '<p class="admin-access"><button data-action="nav" data-view="admin">Backoffice</button></p>'
      : isReal()
        ? '<p class="admin-access"><button data-action="admin-login">Acceso administración</button></p>'
        : '<p class="admin-access"><button data-action="nav" data-view="admin">Acceso administración</button></p>';
  }
  return '<footer><img class="footer-logo" src="data:image/png;base64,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53nSn/s1RLE3+TjLl6/X+TV1D/KF3rvbNiiu1+1cWfx+dHldt3X8b537drd9vtd2K37+I7BzRZIYlLrti4iIiIiISAqTwHpYYGFjLPizUfZYD+t4swoL93xchgVK78aCFjd3PP6SPW7GbjqKiIhUQoFUERERERERqcJirGfQStlyMXkP7RlspOLD2CjH+4D7GUB+OxERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERERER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" alt="Natalia López Studio" width="1362" height="326">'
    +'<p>Natalia López Studio · Reserva con cita previa</p>'
    +footerInstallHtml()+access+'</footer>';
}
function render(){
  refreshUnlocked();
  var band=document.getElementById('demoBand');
  if(band) band.hidden=NL_MODE!=='demo';
  renderNav();
  var app=document.getElementById('app');
  app.innerHTML = (state.view==='home' ? renderHome() : state.view==='citas' ? renderCitas() : state.view==='cuenta' ? renderCuenta() : renderAdmin())
    + renderFooter();
  setupGalleryCarousel();
}

/* ---------- Modal de identificación (registro / acceso / recuperación) ---------- */
var auth=null;        /* {mode, pending:{serviceId,extraId}|null, notice, error, info, draft, consent, remConsent, busy} */
var remNotice=null;   /* ids de recordatorios mostrados dentro de la app */
var remPreview=null;  /* id del recordatorio en vista previa (admin) */
var late=null;        /* modal «Voy a llegar tarde» de la clienta */

function openAuth(mode,pending,notice){
  auth={
    mode:mode||'registro', pending:pending||null, notice:notice||'',
    error:'', info:'', busy:false,
    draft:{nombre:'',telefono:'',email:''},
    consent:false, remConsent:true
  };
  renderModal();
  /* En táctil no abrimos el teclado por sorpresa: la hoja se asienta,
     se ve el formulario completo y la clienta toca el primer campo. */
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches) return;
  var first=document.querySelector('#authForm input');
  if(first) first.focus();
}
function readAuthDraft(){
  if(!auth) return;
  var get=function(id){ var el=document.getElementById(id); return el?el.value:''; };
  if(document.getElementById('authEmail')) auth.draft.email=get('authEmail');
  if(document.getElementById('authName')) auth.draft.nombre=get('authName');
  if(document.getElementById('authPhone')) auth.draft.telefono=get('authPhone');
}
function authField(id,label,type,autocomplete,placeholder,value,inputmode){
  return '<div class="field"><label for="'+id+'">'+label+'</label>'
    +'<input id="'+id+'" type="'+type+'" autocomplete="'+autocomplete+'" placeholder="'+placeholder+'" aria-label="'+label+'" value="'+esc(value||'')+'"'
    +(inputmode?' inputmode="'+inputmode+'"':'')+'></div>';
}
function pwField(id,label,autocomplete,placeholder){
  return '<div class="field"><label for="'+id+'">'+label+'</label>'
    +'<div class="pw-wrap"><input id="'+id+'" type="password" autocomplete="'+autocomplete+'" placeholder="'+placeholder+'" aria-label="'+label+'">'
    +'<button type="button" class="pw-toggle" data-action="pw-toggle" data-target="'+id+'">Mostrar</button></div></div>';
}
function checkRow(action,on,text){
  return '<button type="button" class="check-row" role="checkbox" aria-checked="'+(!!on)+'" data-action="'+action+'">'
    +'<span class="box">'+(on?'✓':'')+'</span><span>'+text+'</span></button>';
}
function renderAuthModal(root){
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  var prevBody=root.querySelector('.modal-body');
  var prevScroll=prevBody?prevBody.scrollTop:0;
  var mode=auth.mode, d=auth.draft;
  var tabs='<div class="auth-tabs" role="tablist" aria-label="Identificación">'
    +'<button type="button" class="'+(mode==='registro'?'on':'')+'" data-action="auth-mode" data-mode="registro">Crear cuenta</button>'
    +'<button type="button" class="'+(mode==='login'?'on':'')+'" data-action="auth-mode" data-mode="login">Iniciar sesión</button>'
    +'</div>';
  var body='';
  if(mode==='registro'){
    body='<p class="muted" style="font-weight:300;line-height:1.65">Para reservar necesitamos identificarte: tu nombre, tu número de teléfono y tu correo electrónico. '
      +'Con tu contraseña podrás iniciar sesión después, ver tus citas y, si nos das permiso, recibir recordatorios de tus citas.</p>'
      +authField('authName','Nombre completo','text','name','Tu nombre y apellidos',d.nombre)
      +authField('authPhone','Número de teléfono','tel','tel','600 000 000',d.telefono,'tel')
      +authField('authEmail','Correo electrónico','email','email','tu@correo.es',d.email,'email')
      +pwField('authPass','Contraseña','new-password','Mínimo 8 caracteres')
      +checkRow('auth-consent',auth.consent,'Acepto las condiciones de reserva y el tratamiento de mis datos para gestionar mis citas en el estudio.')
      +checkRow('auth-rem-consent',auth.remConsent,reminderConsentLabel())
      +(auth.remConsent?'<div class="demo-note">'+esc(reminderChannelNote(d.email))+'</div>':'')
      +(isReal()
        ? '<div class="demo-note">Tu cuenta se guarda en el servidor del estudio y tu contraseña nunca se almacena en claro.</div>'
        : '<div class="demo-note"><strong>En esta demo</strong> tu cuenta se guarda solo en este navegador y la contraseña se almacena cifrada con hash y sal, nunca en claro.</div>')
  }else if(mode==='login'){
    body='<p class="muted" style="font-weight:300;line-height:1.65">Entra con el correo y la contraseña de tu cuenta para reservar y ver tus citas.</p>'
      +authField('authEmail','Correo electrónico','email','email','tu@correo.es',d.email,'email')
      +pwField('authPass','Contraseña','current-password','Tu contraseña')
      +'<p style="margin-top:14px"><button type="button" class="link-btn" data-action="auth-mode" data-mode="recuperar">¿Has olvidado tu contraseña?</button></p>';
  }else{
    body='<p class="muted" style="font-weight:300;line-height:1.65">'
      +(isReal()&&!state.reminderEmailConfigured
        ? 'El estudio aún no tiene activo el envío de correos, así que de momento no podemos enviarte un enlace de recuperación. Contacta con el estudio para que te ayuden con tu cuenta.'
        : 'Escribe el correo de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.')
      +'</p>'
      +authField('authEmail','Correo electrónico','email','email','tu@correo.es',d.email,'email')
      +(isReal()
        ? (state.reminderEmailConfigured
          ? '<div class="demo-note">Si el correo tiene cuenta, recibirás un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.</div>'
          : '<div class="demo-note">El envío de correo no está activo todavía en el estudio.</div>')
        : '<div class="demo-note"><strong>En esta demo no se envía ningún correo real</strong> y no podemos restablecerla por ti.</div>')
      +'<p style="margin-top:14px"><button type="button" class="link-btn" data-action="auth-mode" data-mode="login">Volver a iniciar sesión</button></p>';
  }
  if(mode==='reset'){
    tabs='';
    body='<p class="muted" style="font-weight:300;line-height:1.65">Elige una contraseña nueva para tu cuenta. '
      +'Al guardarla podrás iniciar sesión con ella.</p>'
      +pwField('authPass','Nueva contraseña','new-password','Mínimo 8 caracteres')
      +pwField('authPass2','Repite la nueva contraseña','new-password','La misma contraseña otra vez');
  }
  var submitLabel=mode==='registro'?'Crear cuenta y continuar':mode==='login'?'Iniciar sesión'
    :mode==='reset'?'Guardar contraseña nueva':'Enviar enlace de recuperación';
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h auth-sheet" role="dialog" aria-modal="true" aria-label="Identificación de clienta">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Tu cuenta</p>'
    +'<h2>'+(mode==='registro'?'Identifícate para reservar':mode==='login'?'Bienvenida de nuevo'
      :mode==='reset'?'Crea tu contraseña nueva':'Recuperar contraseña')+'</h2></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'
    +(auth.notice?'<p class="hint" style="margin-bottom:18px;text-align:left">'+esc(auth.notice)+'</p>':'')
    +(auth.pending&&auth.pending.booking?pendingBookingHtml(auth.pending.booking):'')
    +tabs
    +'<form id="authForm" novalidate>'+body
    +(auth.error?'<p class="form-error" role="alert">'+esc(auth.error)+'</p>':'')
    +(auth.info?'<p class="hint" style="margin-top:16px;text-align:left" role="status">'+esc(auth.info)+'</p>':'')
    +'</form></div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-ghost" data-action="close-modal">Ahora no</button>'
    +'<button class="btn btn-solid" data-action="auth-submit" '+(auth.busy?'disabled':'')+'>'+(auth.busy?'Un momento…':submitLabel)+'</button>'
    +'</div></div></div></div>';
  if(prevScroll){ var nb=root.querySelector('.modal-body'); if(nb) nb.scrollTop=prevScroll; }
}
function authFail(msg){
  auth.error=msg; auth.info=''; auth.busy=false;
  renderModal(true);
}
function afterAuth(user,pending,isNew){
  var linked=isReal()?0:linkBookingsToUser(user);
  if(!isReal()){ ensureReminders(); syncUserReminders(user); }
  saveAll();
  auth=null;
  render();
  if(pending&&pending.admin){
    closeModal(true);
    if(refreshUnlocked()){ go('admin'); toast('Bienvenida al backoffice, '+firstName(user.nombre)); }
    else{
      go('citas');
      toast('Has iniciado sesión, pero tu cuenta no es de administración.');
    }
    return;
  }
  if(pending&&pending.booking){
    restorePendingBooking(pending.booking,user);
  }else if(pending){
    /* Sin toast: la propia hoja ya muestra que la reserva continúa */
    openBooking(pending.serviceId,pending.extraId);
  }else{
    closeModal();
    go('citas');
    toast((isNew?'Cuenta creada. ':'Sesión iniciada. ')+'Hola, '+firstName(user.nombre)
      +(linked?'. Hemos vinculado '+linked+' cita'+(linked===1?'':'s')+' a tu cuenta.':''));
  }
  checkDueReminders();
}
function submitAuth(){
  if(!auth||auth.busy) return;
  readAuthDraft();
  var d=auth.draft;
  var passEl=document.getElementById('authPass');
  var password=passEl?passEl.value:'';
  auth.error=''; auth.info='';
  if(auth.mode==='reset'){
    var pass2El=document.getElementById('authPass2');
    if(password.length<8) return authFail('La contraseña debe tener al menos 8 caracteres.');
    if(pass2El&&pass2El.value!==password)
      return authFail('Las dos contraseñas no coinciden. Escríbelas de nuevo.');
    if(!isReal()) return authFail('En esta demo no se puede restablecer la contraseña.');
    auth.busy=true; renderModal(true);
    apiFetch('api/auth/reset',{method:'POST',
      body:{token:auth.resetToken||'',password:password}}).then(function(r){
      if(!r.ok) return authFail(apiMessage(r,
        'El enlace no es válido o ha caducado. Pide uno nuevo desde «¿Has olvidado tu contraseña?».'));
      try{
        var url=new URL(window.location.href);
        url.searchParams.delete('reset');
        window.history.replaceState(null,'',url.toString());
      }catch(e){}
      auth.mode='login'; auth.resetToken=null; auth.busy=false; auth.error='';
      auth.info='Contraseña actualizada. Inicia sesión con la nueva.';
      renderModal(true);
    }).catch(function(){
      authFail('Sin conexión con el servidor. Inténtalo de nuevo en un momento.');
    });
    return;
  }
  if(auth.mode==='recuperar'){
    if(!validEmail(d.email)) return authFail('Escribe un correo electrónico válido.');
    if(!isReal()){
      auth.info='Si existe una cuenta con '+normalizeEmail(d.email)
        +', en la web real del estudio recibirías un enlace para crear una contraseña nueva. En esta demo no se ha enviado ningún correo.';
      renderModal(true);
      return;
    }
    auth.busy=true; renderModal(true);
    /* Respuesta siempre genérica: no se revela si el correo tiene cuenta */
    var generic=state.reminderEmailConfigured
      ? 'Si existe una cuenta con '+normalizeEmail(d.email)
        +', te hemos enviado un enlace para crear una contraseña nueva. Revisa tu correo (también spam).'
      : 'El estudio aún no tiene activo el envío de correos, así que no hemos podido enviarte un enlace. Contacta con el estudio para recuperar el acceso.';
    apiFetch('api/auth/forgot',{method:'POST',body:{email:normalizeEmail(d.email)}})
      .then(function(){
        auth.busy=false; auth.error=''; auth.info=generic; renderModal(true);
      }).catch(function(){
        auth.busy=false; auth.error=''; auth.info=generic; renderModal(true);
      });
    return;
  }
  if(auth.mode==='login'){
    if(!validEmail(d.email)) return authFail('Escribe un correo electrónico válido.');
    if(!password) return authFail('Escribe tu contraseña.');
    if(isReal()){
      auth.busy=true; renderModal(true);
      var pendingReal=auth.pending;
      apiFetch('api/auth/login',{method:'POST',
        body:{email:normalizeEmail(d.email),password:password}}).then(function(r){
        if(!r.ok) return authFail(apiMessage(r,
          'No hemos podido iniciar sesión. Revisa tu correo y tu contraseña.'));
        return finishRealAuth(r,pendingReal,false);
      }).catch(function(){
        authFail('Sin conexión con el servidor. Inténtalo de nuevo en un momento.');
      });
      return;
    }
    var user=userByEmail(d.email);
    if(!user) return authFail('No encontramos una cuenta con ese correo. Revisa el correo o crea tu cuenta.');
    if(user.active===false)
      return authFail('Tu cuenta está desactivada. Ponte en contacto con el estudio.');
    auth.busy=true; renderModal(true);
    var pendingLogin=auth.pending;
    verifyPassword(user,password).then(function(ok){
      if(!ok) return authFail('La contraseña no coincide. Inténtalo de nuevo o recupera tu contraseña.');
      setSession(user.id);
      afterAuth(user,pendingLogin,false);
    });
    return;
  }
  /* Registro */
  var nombre=d.nombre.trim().replace(/\s+/g,' ');
  var telefono=normalizePhone(d.telefono);
  var email=normalizeEmail(d.email);
  if(nombre.length<2) return authFail('Escribe tu nombre completo.');
  if(!validPhone(d.telefono)) return authFail('Escribe un número de teléfono válido, por ejemplo 600 000 000 o +34 600 000 000.');
  if(!validEmail(email)) return authFail('Escribe un correo electrónico válido, por ejemplo tu@correo.es.');
  if(password.length<8) return authFail('La contraseña debe tener al menos 8 caracteres.');
  if(!auth.consent) return authFail('Para crear tu cuenta necesitamos que aceptes las condiciones de reserva y el tratamiento de tus datos.');
  if(isReal()){
    auth.busy=true; renderModal(true);
    var pendingRealReg=auth.pending, remReal=auth.remConsent;
    apiFetch('api/auth/register',{method:'POST',body:{
      nombre:nombre,telefono:telefono,email:email,password:password,
      recordatorios:!!remReal,remConsent:!!remReal,consent:true}}).then(function(r){
      if(!r.ok) return authFail(apiMessage(r,
        'No hemos podido crear tu cuenta. Revisa los datos e inténtalo de nuevo.'));
      return finishRealAuth(r,pendingRealReg,true);
    }).catch(function(){
      authFail('Sin conexión con el servidor. Inténtalo de nuevo en un momento.');
    });
    return;
  }
  if(userByEmail(email)) return authFail('Ya existe una cuenta con ese correo. Inicia sesión con tu contraseña.');
  if(userByPhone(telefono)) return authFail('Ya existe una cuenta con ese teléfono. Inicia sesión o usa otro número.');
  auth.busy=true; renderModal(true);
  var pendingReg=auth.pending, remConsent=auth.remConsent;
  var salt=randomSalt();
  hashPassword(password,salt).then(function(r){
    var prefs=defaultPrefs();
    prefs.recordatorios=!!remConsent;
    prefs.r24=prefs.r12=prefs.r1=!!remConsent;
    var user={
      id:uid('USR').toLowerCase(), nombre:nombre, telefono:telefono, email:email,
      salt:salt, hash:r.hash, algo:r.algo, created:Date.now(), prefs:prefs,
      role:'client', active:true,
      consent:{privacidad:true,recordatorios:remConsent,at:Date.now()}
    };
    state.users.push(user);
    setSession(user.id);
    afterAuth(user,pendingReg,true);
  });
}
/* Tras login/registro en real: recarga el bootstrap (sesión y datos del
   servidor) y continúa donde estaba (reserva preseleccionada o admin). */
function finishRealAuth(r,pending,isNew){
  var data=bootstrapData(r.data);
  var applyAndGo=function(){
    var user=currentUser();
    if(!user){
      return authFail('La sesión no se ha podido confirmar. Inténtalo de nuevo.');
    }
    afterAuth(user,pending,isNew);
  };
  if(data){ applyBootstrap(data); applyAndGo(); return; }
  reloadBootstrap(false).then(function(ok){
    if(ok){ applyAndGo(); return; }
    var u=r.data&&r.data.user;
    if(u&&u.id){
      if(!userById(u.id)) state.users=normalizeUsers(state.users.concat([u]));
      state.sessionUserId=u.id;
      refreshUnlocked();
      applyAndGo();
      return;
    }
    authFail('La sesión no se ha podido confirmar. Inténtalo de nuevo.');
  });
}
function logoutClient(){
  state.profileMsg=''; state.profileError='';
  state.accountDeleteConfirm=false;
  if(isReal()){
    apiFetch('api/auth/logout',{method:'POST',body:{}})
      .then(function(){ return reloadBootstrap(false); })
      .catch(function(){ return reloadBootstrap(false); })
      .then(function(){
        go('home');
        toast('Sesión cerrada. Hasta pronto.');
      });
    return;
  }
  setSession(null);
  saveAll();
  go('home');
  toast('Sesión cerrada. Hasta pronto.');
}
/* Aviso de recordatorio dentro de la app */
function renderRemNotice(root){
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  var items=remNotice.map(function(id){
    return state.reminders.filter(function(r){return r.id===id;})[0];
  }).filter(Boolean);
  var blocks=items.map(function(r){
    var b=state.bookings.filter(function(x){return x.id===r.bookingId;})[0];
    if(!b) return '';
    var t=reminderTemplate(r,b);
    return '<div class="tpl-preview" style="margin-bottom:14px"><p class="subj">'+esc(t.asunto)+'</p>'+esc(t.cuerpo)+'</div>';
  }).join('');
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h" role="dialog" aria-modal="true" aria-label="Recordatorio de tu cita">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Recordatorio</p><h2>Tu cita se acerca</h2></div>'
    +'<button class="x-btn" data-action="rem-notice-close" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'+blocks
    +'<p class="muted" style="font-size:13px;font-weight:300">Este aviso se te muestra dentro de la app. '
    +esc(reminderChannelNote(currentUser()?currentUser().email:''))+'</p></div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-ghost" data-action="rem-notice-close">Entendido</button>'
    +'<button class="btn btn-solid" data-action="rem-notice-citas">Ver mi cita</button>'
    +'</div></div></div></div>';
}
/* Vista previa de un recordatorio en el backoffice */
function renderRemPreview(root){
  var r=state.reminders.filter(function(x){return x.id===remPreview;})[0];
  if(!r){ remPreview=null; closeModal(); return; }
  var b=state.bookings.filter(function(x){return x.id===r.bookingId;})[0];
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  var t=b?reminderTemplate(r,b):null;
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h" role="dialog" aria-modal="true" aria-label="Vista previa del recordatorio">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Recordatorio · '+esc(remLabel(r.offsetH))+'</p>'
    +'<h2>Vista previa</h2>'
    +'<p class="muted" style="font-weight:300;margin-top:4px">'
    +(r.channel==='email'?'Correo a ':'Teléfono (SMS/WhatsApp) ')+esc(r.destinatario||'—')
    +' · envío '+esc(fmtDateTime(r.sendAt))+' · '+esc(remEstadoLabel(r.estado))+'</p></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'
    +(t?'<div class="tpl-preview"><p class="subj">'+esc(t.asunto)+'</p>'+esc(t.cuerpo)+'</div>'
       :'<p class="hint">La cita de este recordatorio ya no existe.</p>')
    +(isReal()
      ? '<div class="demo-note">Vista previa del correo que '
        +(r.estado==='enviado'?'envió el servidor.':r.estado==='sin-proveedor'
          ?'enviaría el servidor: no se ha enviado porque el proveedor de correo no está configurado.'
          :'enviará el servidor a su hora.')
        +'</div>'
      : '<div class="demo-note"><strong>Simulación en demo:</strong> así se verá el aviso. No se ha enviado ningún correo ni SMS real.</div>')
    +'</div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-solid" data-action="close-modal">Cerrar</button>'
    +'</div></div></div></div>';
}

/* ---------- Modal «Voy a llegar tarde» ----------
   Selección en sitio (sin re-render): solo cambian la opción marcada, la
   hora prevista de llegada y el aviso de posible invasión. Sin saltos. */
function openLateNotice(bookingId){
  var user=currentUser();
  var b=bookingById(bookingId);
  if(!b||!user) return;
  var notice=activeLateNotice(b.id);
  if(!notice&&!canSendLateNotice(b,user)){
    toast('Solo puedes avisar de un retraso en tus citas confirmadas que aún no han terminado.');
    renderKeepScroll();
    return;
  }
  late={
    bookingId:b.id,
    delayMin:notice?notice.delayMin:15,
    plus:notice?!!notice.plus:false,
    message:notice?notice.message:'',
    updating:!!notice, error:'', done:null
  };
  renderModal();
}
function lateEtaHtml(b){
  return '<div class="summary late-eta">'
    +'<div class="srow"><span class="k">Retraso estimado</span><span class="v">'+esc(lateLabel(late.delayMin,late.plus))+'</span></div>'
    +'<div class="srow total"><span class="k">Llegada prevista</span><span class="v">'
    +esc(lateEtaTime(b.date,b.time,late.delayMin))+'</span></div></div>';
}
function lateWarnHtml(b){
  var warn=lateWarningText(b,late.delayMin,late.plus);
  return warn?'<div class="closure-warning late-warning" role="alert"><p>'+esc(warn)+'</p></div>':'';
}
function renderLateModal(root){
  var b=bookingById(late.bookingId);
  if(!b){ late=null; closeModal(); return; }
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  if(late.done){
    var n=late.done;
    root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h" role="dialog" aria-modal="true" aria-label="Aviso de retraso enviado">'
      +'<div class="modal-body center-body"><div class="success">'
      +'<div class="ok"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12.5l5 5L20 6.5"/></svg></div>'
      +'<h3>'+(late.updating?'Aviso actualizado':'Aviso enviado al estudio')+'</h3>'
      +'<p>Gracias por avisar, '+esc(firstName(b.nombre))+'. Tu aviso ha quedado registrado '
      +'como notificación en el panel de Natalia López Studio.</p>'
      +'<div class="summary" style="margin-top:18px">'
      +'<div class="srow"><span class="k">Tratamiento</span><span class="v">'+esc(b.serviceName)+'</span></div>'
      +'<div class="srow"><span class="k">Tu cita</span><span class="v">'+esc(longDate(b.date))+' · '+esc(b.time)+'</span></div>'
      +'<div class="srow"><span class="k">Retraso estimado</span><span class="v">'+esc(lateLabel(n.delayMin,n.plus))+'</span></div>'
      +'<div class="srow total"><span class="k">Llegada prevista</span><span class="v">'
      +esc(lateEtaTime(b.date,b.time,n.delayMin))+'</span></div></div>'
      +(n.message?'<div class="contact-box">Tu mensaje: «'+esc(n.message)+'»</div>':'')
      +'<p class="muted" style="font-size:13px;margin-top:14px">Lo verás en tu cita, en «Mis citas». '
      +'Si cambia tu retraso, actualízalo desde ahí; si al final llegas a tu hora, retira el aviso.</p>'
      +'</div></div>'
      +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
      +'<button class="btn btn-ghost" data-action="close-modal">Cerrar</button>'
      +'<button class="btn btn-solid" data-action="goto-citas">Ver mi cita</button>'
      +'</div></div></div></div>';
    return;
  }
  var options=LATE_DELAYS.map(function(d){
    var plus=d===30;
    var sel=late.delayMin===d&&!!late.plus===plus;
    return '<button type="button" class="slot'+(sel?' sel':'')+'" data-action="late-delay" '
      +'data-delay="'+d+'" data-plus="'+(plus?'1':'0')+'" aria-pressed="'+sel+'">'
      +(plus?'30 min o más':d+' min')+'</button>';
  }).join('');
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h" role="dialog" aria-modal="true" aria-label="Avisar de que llegarás tarde">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Mis citas</p>'
    +'<h2>'+(late.updating?'Actualizar aviso de retraso':'Voy a llegar tarde')+'</h2>'
    +'<p class="muted" style="font-weight:300;margin-top:4px">'+esc(b.serviceName)
    +' · '+esc(longDate(b.date))+' · '+esc(b.time)+'</p></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'
    +'<p class="muted" style="font-weight:300;line-height:1.65">Cuéntanos cuánto crees que te retrasarás '
    +'y lo recibiremos como notificación en nuestro panel para tenerlo en cuenta. Tu cita no se cancela.</p>'
    +'<h4 class="lab">Retraso estimado</h4>'
    +'<div class="late-options" role="group" aria-label="Retraso estimado">'+options+'</div>'
    +'<div id="lateEta">'+lateEtaHtml(b)+'</div>'
    +'<div id="lateWarn">'+lateWarnHtml(b)+'</div>'
    +'<div class="field"><label for="lateMsg">Mensaje para el estudio (opcional)</label>'
    +'<textarea id="lateMsg" rows="3" maxlength="240" placeholder="Por ejemplo: salgo ahora, hay tráfico en la entrada…" '
    +'aria-label="Mensaje para el estudio">'+esc(late.message)+'</textarea></div>'
    +'<div id="lateError">'+(late.error?'<p class="form-error" role="alert">'+esc(late.error)+'</p>':'')+'</div>'
    +'</div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-ghost" data-action="close-modal">Cancelar</button>'
    +'<button class="btn btn-solid" data-action="late-send">'+(late.updating?'Actualizar aviso':'Avisar al estudio')+'</button>'
    +'</div></div></div></div>';
}
function updateLateInPlace(){
  if(!late) return;
  var b=bookingById(late.bookingId);
  if(!b) return;
  var nodes=document.querySelectorAll('[data-action="late-delay"]');
  for(var i=0;i<nodes.length;i++){
    var sel=+nodes[i].getAttribute('data-delay')===late.delayMin
      &&(nodes[i].getAttribute('data-plus')==='1')===!!late.plus;
    nodes[i].classList.toggle('sel',sel);
    nodes[i].setAttribute('aria-pressed',sel?'true':'false');
  }
  var eta=document.getElementById('lateEta');
  if(eta) eta.innerHTML=lateEtaHtml(b);
  var warn=document.getElementById('lateWarn');
  if(warn) warn.innerHTML=lateWarnHtml(b);
}
function submitLateNotice(){
  if(!late) return;
  var user=currentUser();
  var b=bookingById(late.bookingId);
  var msgEl=document.getElementById('lateMsg');
  late.message=msgEl?msgEl.value.trim().slice(0,240):late.message;
  if(!b||!user||b.userId!==user.id){
    late.error='Esta cita no pertenece a tu cuenta, así que no podemos enviar el aviso.';
    renderModal(true);
    return;
  }
  if(!canSendLateNotice(b,user)&&!activeLateNotice(b.id)){
    late.error='Esta cita ya no está confirmada o ya ha terminado, así que no se puede avisar de un retraso.';
    renderModal(true);
    return;
  }
  var n=sendLateNotice(b,user,late.delayMin,late.plus,late.message);
  saveAll();
  late.done=n;
  late.error='';
  state.lateWithdrawTarget=null;
  renderKeepScroll();
  renderModal();
}

/* ---------- Reserva en 3 pasos ---------- */
var bk=null;      /* estado del modal de reserva */
var resched=null; /* estado del modal de reprogramación */

function bkService(){ return bk && bk.serviceId ? svcById(bk.serviceId) : null; }
function bkExtras(){ return bk ? bk.extraIds.map(extraById).filter(Boolean) : []; }
function bkTotal(){
  var s=bkService(); if(!s) return 0;
  return s.price + bkExtras().reduce(function(a,e){return a+e.price;},0);
}
function bkDuration(){
  var s=bkService(); if(!s) return 0;
  return s.duration + bkExtras().reduce(function(a,e){return a+e.duration;},0);
}
function holdExpiryText(expiresAt){
  if(!expiresAt) return '';
  var d=new Date(expiresAt);
  return pad(d.getHours())+':'+pad(d.getMinutes());
}
function bkHoldActive(){
  return !!(bk&&bk.holdToken&&bk.holdExpiresAt&&bk.holdExpiresAt>Date.now());
}
function releaseHoldToken(token){
  if(!token||!isReal()) return Promise.resolve();
  return apiFetch('api/holds/release',{method:'POST',body:{holdToken:token},keepalive:true})
    .catch(function(){});
}
function clearBkHold(release){
  if(!bk) return;
  var token=bk.holdToken, busyId=bk.holdBusyId;
  bk.holdToken=null; bk.holdBusyId=null; bk.holdExpiresAt=null;
  if(busyId) state.holds=normalizeHolds(state.holds).filter(function(h){return h.id!==busyId;});
  return release?releaseHoldToken(token):Promise.resolve();
}
function createBkHold(){
  if(bkHoldActive()) return Promise.resolve(true);
  if(!bk||!bk.serviceId||!bk.date||!bk.time) return Promise.reject(new Error('Elige tratamiento, fecha y hora.'));
  var released=clearBkHold(true);
  if(!isReal()){
    bk.holdToken='demo-'+uid('HOLD').toLowerCase();
    bk.holdBusyId='hold-'+bk.holdToken;
    bk.holdExpiresAt=Date.now()+10*60000;
    state.holds=normalizeHolds(state.holds).concat([{
      id:bk.holdBusyId,date:bk.date,time:bk.time,duration:bkDuration(),
      status:'confirmada',busy:true,hold:true,expiresAt:bk.holdExpiresAt
    }]);
    return Promise.resolve(true);
  }
  return released.then(function(){
    return apiFetch('api/holds',{method:'POST',body:{
      serviceId:bk.serviceId,extraIds:bk.extraIds.slice(),date:bk.date,time:bk.time
    }});
  }).then(function(r){
    if(!r.ok||!r.data||!r.data.holdToken){
      throw new Error(apiMessage(r,'Ese hueco ya no está disponible. Elige otra hora.'));
    }
    bk.holdToken=r.data.holdToken;
    bk.holdBusyId=r.data.holdBusyId||'';
    bk.holdExpiresAt=tsOf(r.data.expiresAt)||Date.now()+10*60000;
    state.holds=normalizeHolds(state.holds).filter(function(h){return h.id!==bk.holdBusyId;})
      .concat([{id:bk.holdBusyId,date:bk.date,time:bk.time,duration:bkDuration(),
        status:'confirmada',busy:true,hold:true,expiresAt:bk.holdExpiresAt}]);
    return true;
  });
}
function holdNoteHtml(){
  if(!bk||!bk.date||!bk.time) return '';
  if(bkHoldActive()){
    return '<div class="hold-note" role="status"><strong>Hueco retenido para ti</strong> hasta las '
      +esc(holdExpiryText(bk.holdExpiresAt))+' mientras confirmas'
      +(isReal()?'':'. En esta demostración la retención es solo en esta pestaña y no bloquea a otras personas')
      +'.</div>';
  }
  if(bk.holdToken&&bk.holdExpiresAt&&bk.holdExpiresAt<=Date.now()){
    return '<div class="hold-note is-expired" role="status">La retención temporal ha caducado. '
      +'Al confirmar comprobaremos de nuevo si el hueco sigue libre.</div>';
  }
  return '';
}
function pendingBookingSnapshot(){
  return {
    serviceId:bk.serviceId,extraIds:bk.extraIds.slice(),date:bk.date,time:bk.time,
    holdToken:bk.holdToken,holdBusyId:bk.holdBusyId,holdExpiresAt:bk.holdExpiresAt
  };
}
function pendingBookingHtml(pending){
  var svc=svcById(pending.serviceId);
  var extras=(pending.extraIds||[]).map(extraById).filter(Boolean);
  var duration=(svc?svc.duration:0)+extras.reduce(function(a,e){return a+e.duration;},0);
  var total=(svc?svc.price:0)+extras.reduce(function(a,e){return a+e.price;},0);
  return summaryHtml(svc?svc.name:'Tratamiento',extras.map(function(e){return e.name;}),
      pending.date,pending.time,duration,total,!!(svc&&svc.desde))
    +(pending.holdExpiresAt&&pending.holdExpiresAt>Date.now()
      ? '<div class="hold-note" role="status"><strong>Hueco retenido para ti</strong> hasta las '
        +esc(holdExpiryText(pending.holdExpiresAt))+' mientras te identificas'
        +(isReal()?'':'. En esta demostración la retención es solo en esta pestaña')
        +'.</div>'
      : '<div class="hold-note is-expired" role="status">La retención temporal ha caducado; al volver comprobaremos si el hueco sigue libre.</div>');
}
function restorePendingBooking(pending,user){
  bk={step:3,serviceId:pending.serviceId,extraIds:(pending.extraIds||[]).slice(),
    date:pending.date,time:pending.time,
    nombre:user.nombre,telefono:fmtPhone(user.telefono),email:user.email,
    error:'',done:null,doneReminders:[],confirming:false,holdBusy:false,
    holdToken:pending.holdToken||null,holdBusyId:pending.holdBusyId||null,
    holdExpiresAt:pending.holdExpiresAt||null};
  if(bkHoldActive()){ renderModal(); return; }
  createBkHold().then(function(){
    renderModal();
  }).catch(function(err){
    bk.step=2; bk.time=null; bk.error=err.message||'Ese hueco ya no está disponible. Elige otra hora.';
    if(isReal()) reloadBootstrap(false).then(function(){ renderModal(true); });
    else renderModal(true);
  });
}
function openBooking(serviceId, extraId){
  var user=currentUser();
  var firstActive=state.services.filter(function(s){return s.active;})[0];
  bk={step:1, serviceId:serviceId||(firstActive?firstActive.id:null),
      extraIds:extraId?[extraId]:[], date:null, time:null,
      nombre:user?user.nombre:'', telefono:user?fmtPhone(user.telefono):'',
      email:user?user.email:'',
      error:'', done:null, doneReminders:[], confirming:false, holdBusy:false,
      holdToken:null, holdBusyId:null, holdExpiresAt:null};
  renderModal();
}

/* ---------- Hoja inferior móvil: cierre, foco, arrastre y teclado ----------
   Cerrar anima la hoja hacia abajo (o el modal centrado en escritorio)
   y devuelve el foco al botón que lo abrió, sin tocar el scroll de la
   página. Si se abre otro modal durante el cierre, el temporizador no
   debe borrarlo: lo protege modalEpoch. */
var modalOpener=null, modalOpenerInfo=null, modalEpoch=0, modalCloseTimer=null;
function rememberOpener(el){
  modalOpener=el;
  modalOpenerInfo={
    action:el.getAttribute('data-action'),
    service:el.getAttribute('data-service'),
    extra:el.getAttribute('data-extra'),
    id:el.getAttribute('data-id'),
    view:el.getAttribute('data-view'),
    platform:el.getAttribute('data-platform'),
    source:el.getAttribute('data-source'),
    fab:!!(el.closest&&el.closest('.mobile-nav'))
  };
}
function restoreModalFocus(){
  var el=modalOpener, info=modalOpenerInfo;
  modalOpener=null; modalOpenerInfo=null;
  /* Tras identificarse, la página se re-renderiza y el botón original
     puede haber desaparecido: se busca su equivalente conectado
     (misma acción y servicio; la barra inferior si se abrió desde ahí). */
  if((!el||!el.isConnected)&&info){
    var cands=document.querySelectorAll('[data-action="'+info.action+'"]');
    el=null;
    for(var i=0;i<cands.length;i++){
      var c=cands[i];
      if(info.fab!==!!(c.closest&&c.closest('.mobile-nav'))) continue;
      if((c.getAttribute('data-service')||null)!==info.service) continue;
      if((c.getAttribute('data-extra')||null)!==info.extra) continue;
      if(info.id&&(c.getAttribute('data-id')||null)!==info.id) continue;
      if(info.view&&(c.getAttribute('data-view')||null)!==info.view) continue;
      if(info.platform&&(c.getAttribute('data-platform')||null)!==info.platform) continue;
      if(info.source&&(c.getAttribute('data-source')||null)!==info.source) continue;
      var r=c.getBoundingClientRect();
      if(!r.width||r.right<=0||r.left>=window.innerWidth) continue;
      el=c; break;
    }
    if(!el) el=document.querySelector('.mobile-nav [data-action="open-booking"]')
      ||document.querySelector('[data-action="open-booking"]');
  }
  if(el&&el.isConnected){
    try{ el.focus({preventScroll:true}); }catch(e){ el.focus(); }
  }
}
/* Con el teclado abierto, la hoja se ajusta al visualViewport para que
   el pie fijo (Continuar / Confirmar / Crear cuenta) nunca quede tapado. */
function syncSheetViewport(){
  var ov=document.querySelector('#modalRoot .overlay');
  if(!ov||ov.classList.contains('closing')) return;
  if(window.visualViewport&&window.innerWidth<=767){
    ov.style.height=window.visualViewport.height+'px';
    ov.style.top=window.visualViewport.offsetTop+'px';
    ov.style.bottom='auto';
  }else{
    ov.style.height=''; ov.style.top=''; ov.style.bottom='';
  }
}
function finishModalRender(root,wasOpen,forceFocus){
  var ov=root.querySelector('.overlay');
  if(!ov||ov.classList.contains('closing')) return;
  document.body.style.overflow='hidden';
  syncSheetViewport();
  var modal=ov.querySelector('.modal');
  if(modal){
    modal.setAttribute('tabindex','-1');
    if(!wasOpen||forceFocus) modal.focus({preventScroll:true});
  }
}
function closeModal(force){
  /* La hoja de instalación abierta desde la confirmación de reserva
     se cierra volviendo a esa confirmación (calendario y código),
     salvo cierre forzado al navegar a Mis citas. */
  if(!force&&installSheet&&bk&&bk.done){
    installSheet=null;
    renderModal(true);
    return;
  }
  /* Tras confirmar una reserva, la invitación de instalación espera
     a que la confirmación (código y botón de calendario) se cierre:
     nunca la tapa. Al cerrar cualquier otro modal, se reintenta la
     invitación que estuviera esperando su momento. */
  var offerAfterBooking=!!(bk&&bk.done&&bk.offerInstall);
  if(bk&&!bk.done) clearBkHold(true);
  if(auth&&auth.pending&&auth.pending.booking&&auth.pending.booking.holdToken){
    releaseHoldToken(auth.pending.booking.holdToken);
    if(auth.pending.booking.holdBusyId)
      state.holds=normalizeHolds(state.holds).filter(function(h){
        return h.id!==auth.pending.booking.holdBusyId;
      });
  }
  bk=null; resched=null; adm=null; auth=null; remNotice=null; remPreview=null; late=null; cobro=null; installSheet=null;
  var afterClose=function(){
    if(offerAfterBooking) scheduleInstallInvite('reserva',750);
    else retryPendingInstallInvite();
  };
  var root=document.getElementById('modalRoot');
  var overlay=root.querySelector('.overlay');
  if(!overlay){
    root.innerHTML='';
    document.body.style.overflow='';
    restoreModalFocus();
    afterClose();
    return;
  }
  if(overlay.classList.contains('closing')) return;
  var modal=overlay.querySelector('.modal');
  var reduced=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  overlay.classList.remove('no-anim');
  overlay.classList.add('closing');
  /* Si venimos de arrastrar, la hoja sigue desde donde está el dedo */
  if(modal&&modal.style.transform&&window.innerWidth<=767){
    modal.classList.add('drag-exit');
    modal.style.transition=reduced?'none':'transform .34s cubic-bezier(.5,.05,.75,.4)';
    modal.style.transform='translateY(104%)';
  }
  var epoch=++modalEpoch;
  window.clearTimeout(modalCloseTimer);
  modalCloseTimer=window.setTimeout(function(){
    if(epoch!==modalEpoch) return;
    root.innerHTML='';
    document.body.style.overflow='';
    restoreModalFocus();
  },reduced?0:(window.innerWidth<=767?340:240));
  afterClose();
}
/* Arrastre hacia abajo desde el asa/cabecera (y desde el cuerpo de las
   hojas de confirmación, que no tienen cabecera). Sigue al dedo; si no
   supera el umbral ni lleva velocidad, vuelve a su sitio. El scroll
   interno no se toca: la cabecera tiene touch-action:none y el cuerpo
   central conserva su pan-y. */
(function initSheetDrag(){
  var drag=null;
  document.addEventListener('pointerdown',function(ev){
    if(window.innerWidth>767||ev.button>0) return;
    if(!ev.target.closest) return;
    var zone=ev.target.closest('.modal-head')||ev.target.closest('.modal-body.center-body');
    if(!zone) return;
    if(ev.target.closest('button,a,input,select,textarea,label,[data-action]')) return;
    var modal=ev.target.closest('.modal');
    var overlay=ev.target.closest('.overlay');
    if(!modal||!overlay||overlay.classList.contains('closing')) return;
    drag={modal:modal,overlay:overlay,startY:ev.clientY,lastY:ev.clientY,
          lastT:Date.now(),vy:0,dy:0,id:ev.pointerId};
  });
  document.addEventListener('pointermove',function(ev){
    if(!drag||ev.pointerId!==drag.id) return;
    var now=Date.now(), dt=now-drag.lastT;
    if(dt>0) drag.vy=(ev.clientY-drag.lastY)/dt;
    drag.lastY=ev.clientY; drag.lastT=now;
    drag.dy=Math.max(0,ev.clientY-drag.startY);
    if(drag.dy>2){
      drag.modal.style.transition='none';
      drag.modal.style.transform='translateY('+drag.dy+'px)';
      var alpha=Math.max(.08,.45*(1-drag.dy/520));
      drag.overlay.style.backgroundColor='rgba(26,26,26,'+alpha+')';
    }
  },{passive:true});
  function endDrag(ev){
    if(!drag||ev.pointerId!==drag.id) return;
    var d=drag; drag=null;
    if(d.dy>110||(d.dy>42&&d.vy>0.55)){ closeModal(); return; }
    if(d.dy>2){
      d.modal.style.transition='transform .38s cubic-bezier(.22,1.25,.36,1)';
      d.modal.style.transform='';
      d.overlay.style.backgroundColor='';
      window.setTimeout(function(){ d.modal.style.transition=''; },400);
    }
  }
  document.addEventListener('pointerup',endDrag);
  document.addEventListener('pointercancel',endDrag);
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',syncSheetViewport);
    window.visualViewport.addEventListener('scroll',syncSheetViewport);
  }
  window.addEventListener('resize',syncSheetViewport);
  /* Al tocar un campo, que quede visible sobre el teclado sin saltos */
  document.addEventListener('focusin',function(ev){
    if(window.innerWidth>767) return;
    var el=ev.target;
    if(!el.closest||!el.closest('.modal-body')) return;
    if(!/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName||'')) return;
    window.setTimeout(function(){
      syncSheetViewport();
      var body=el.closest('.modal-body');
      if(!body) return;
      var br=body.getBoundingClientRect(), er=el.getBoundingClientRect();
      if(er.top<br.top+8||er.bottom>br.bottom-8){
        el.scrollIntoView({block:'center',behavior:'smooth'});
      }
    },320);
  });
})();

function daysHtml(selectedIso, action){
  return '<div class="days">'+nextDays(14).map(function(d){
    var iso=isoOf(d), closure=closureFor(iso);
    var closed=state.avail.days.indexOf(d.getDay())===-1||!!closure;
    var label=longDate(iso)+(closure?', cerrado · '+closureLabel(closure):closed?', cerrado':'');
    return '<button type="button" class="day'+(selectedIso===iso?' sel':'')+(closure?' is-closure':'')+'" data-action="'+action+'" data-date="'+iso+'" '+(closed?'disabled':'')
      +' title="'+esc(label)+'" aria-label="'+esc(label)+'">'
      +'<span class="dw">'+DAYS_CORTOS[d.getDay()]+'</span><span class="dn" style="display:block">'+d.getDate()+'</span><span class="dm">'+MESES_CORTOS[d.getMonth()]+'</span>'
      +(closure?'<span class="dclosed">Cerrado</span>':'')+'</button>';
  }).join('')+'</div>'
  +(nextClosure()&&nextClosure().start<=isoOf(nextDays(14)[13])
    ? '<p class="hint" style="margin-top:12px;text-align:left">Cierre próximo: '+esc(closureRangeText(nextClosure()))+' · '+esc(closureLabel(nextClosure()))+'. Esos días no aceptan reservas.</p>'
    : '');
}
function slotsHtml(iso, durationMin, selectedTime, action, excludeId){
  if(!iso) return '<p class="hint">Selecciona primero una fecha para ver los huecos disponibles.</p>';
  var closure=closureFor(iso);
  if(closure) return '<p class="hint">Cerrado el '+esc(longDate(iso))+' · '+esc(closureLabel(closure))
    +' ('+esc(closureRangeText(closure))+'). Elige otra fecha.</p>';
  var slots=availableSlots(iso,durationMin,excludeId);
  if(!slots.length) return '<p class="hint">Sin huecos este día para un servicio de '+fmtDur(durationMin)+'. Prueba con otra fecha.</p>';
  var morning=slots.filter(function(t){return toMin(t)<720;});
  var afternoon=slots.filter(function(t){return toMin(t)>=720;});
  var group=function(title,arr){
    if(!arr.length) return '';
    return '<p class="slot-group">'+title+'</p><div class="slots">'+arr.map(function(t){
      return '<button type="button" class="slot'+(selectedTime===t?' sel':'')+'" data-action="'+action+'" data-time="'+t+'">'+t+'</button>';
    }).join('')+'</div>';
  };
  return '<p class="muted" style="font-size:13.5px;font-weight:300">'+slots.length+' tramo'+(slots.length===1?'':'s')+' disponible'+(slots.length===1?'':'s')+' · '+esc(longDate(iso))+'</p>'
    +group('Mañana',morning)+group('Tarde',afternoon);
}
function summaryHtml(serviceName, extraNames, date, time, durationMin, total, desde){
  return '<div class="summary">'
    +'<div class="srow"><span class="k">Tratamiento</span><span class="v">'+esc(serviceName)+'</span></div>'
    +(extraNames.length?'<div class="srow"><span class="k">Complementos</span><span class="v">'+esc(extraNames.join(' · '))+'</span></div>':'')
    +'<div class="srow"><span class="k">Estudio</span><span class="v">Natalia López Studio</span></div>'
    +'<div class="srow"><span class="k">Fecha</span><span class="v">'+esc(longDate(date))+'</span></div>'
    +'<div class="srow"><span class="k">Hora</span><span class="v">'+esc(time)+' · '+fmtDur(durationMin)+'</span></div>'
    +'<div class="srow total"><span class="k">Total'+(desde?' (desde)':'')+'</span><span class="v">'+fmtPrice(total)+'</span></div>'
    +'</div>';
}

function renderModal(preserveScroll){
  var root=document.getElementById('modalRoot');
  /* Un render nuevo cancela cualquier cierre en curso */
  modalEpoch++;
  window.clearTimeout(modalCloseTimer);
  var wasOpen=!!root.querySelector('.modal');
  /* La invitación automática nunca compite con un modal: si se abre
     reserva, identificación o backoffice, cede el sitio */
  if(installInvite&&installModalOpen()) hideInstallInvite();
  if(installSheet){ renderInstallModal(root); finishModalRender(root,wasOpen); return; }
  if(cobro){ renderCobroModal(root); finishModalRender(root,wasOpen); return; }
  if(adm){ renderAdminModal(root); finishModalRender(root,wasOpen); return; }
  if(auth){ renderAuthModal(root); finishModalRender(root,wasOpen); return; }
  if(remNotice){ renderRemNotice(root); finishModalRender(root,wasOpen); return; }
  if(remPreview){ renderRemPreview(root); finishModalRender(root,wasOpen); return; }
  if(late){ renderLateModal(root); finishModalRender(root,wasOpen); return; }
  if(resched){ renderResched(root); finishModalRender(root,wasOpen); return; }
  if(!bk){ root.innerHTML=''; document.body.style.overflow=''; return; }
  document.body.style.overflow='hidden';
  /* Si el modal ya estaba abierto, no repetir la animación de entrada */
  var prevBody=root.querySelector('.modal-body');
  var prevScroll=(preserveScroll&&prevBody)?prevBody.scrollTop:0;
  var overlayCls='overlay'+(wasOpen?' no-anim':'');

  if(bk.done){
    var b=bk.done;
    root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal fixed-h" role="dialog" aria-modal="true" aria-label="Reserva confirmada">'
      +'<div class="modal-body center-body"><div class="success">'
      +'<div class="ok"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12.5l5 5L20 6.5"/></svg></div>'
      +'<h3>Reserva confirmada</h3>'
      +'<p>Gracias, '+esc(b.nombre.split(' ')[0])+'. Tu cita ha quedado guardada; consérvala con este código:</p>'
      +'<div><span class="code-pill">'+esc(b.id)+'</span></div>'
      +summaryHtml(b.serviceName,b.extraNames,b.date,b.time,b.duration,b.total,b.desde)
      +calendarActionsHtml(b,false)
      +(bk.doneReminders&&bk.doneReminders.length
        ? '<div class="contact-box">Recordatorios de tu cita activados.'
          +'<br><span class="muted">'+esc(reminderChannelNote(b.email))+'</span></div>'
        : '')
      +policyNoticeHtml('in-confirm')
      /* Sin oferta dentro de la confirmación: la invitación de
         instalación aparece como hoja al cerrarla, sin tapar el
         código ni el botón de añadir al calendario */
      +'</div></div>'
      +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
      +'<button class="btn btn-ghost" data-action="close-modal">Cerrar</button>'
      +'<button class="btn btn-solid" data-action="goto-citas">Ver mis citas</button>'
      +'</div></div></div></div>';
    finishModalRender(root,wasOpen,true);
    return;
  }

  var headLabels=['Servicio','Fecha y hora','Confirmación'];
  var stepLabels=['Servicio','Fecha','Confirmar'];
  var stepper='<div class="stepper" aria-label="Paso '+bk.step+' de 3: '+headLabels[bk.step-1]+'">'+stepLabels.map(function(l,i){
    var n=i+1;
    return (i?'<span class="step-line'+(bk.step>n-1?' on':'')+'"></span>':'')
      +'<span class="step-dot'+(bk.step>=n?' on':'')+'"><span class="dot">'+(bk.step>n?'✓':n)+'</span><span>'+l+'</span></span>';
  }).join('')+'</div>';

  var body='';
  if(bk.step===1){
    var svcPicks=state.services.map(function(s){
      var sel=bk.serviceId===s.id;
      return '<button type="button" class="pick'+(sel?' sel':'')+'" data-action="bk-service" data-id="'+esc(s.id)+'" '+(s.active?'':'disabled')+'>'
        +'<span class="radio"></span><span><span class="nm">'+esc(s.name)+'</span>'
        +'<span class="sub" style="display:block">'+esc(s.category)+' · '+fmtDur(s.duration)
        +(s.tag?' · '+esc(s.tag):'')+(s.active?'':' · Próximamente')+'</span></span>'
        +'<span class="pr">'+(s.desde?'<small>desde</small>':'')+fmtPrice(s.price)+'</span></button>';
    }).join('');
    var extraPicks=state.extras.map(function(e){
      var sel=bk.extraIds.indexOf(e.id)!==-1;
      return '<button type="button" class="pick'+(sel?' sel':'')+'" data-action="bk-extra" data-id="'+esc(e.id)+'" aria-pressed="'+sel+'">'
        +'<span class="check">'+(sel?'✓':'')+'</span><span><span class="nm">'+esc(e.name)+'</span>'
        +'<span class="sub" style="display:block">'+esc(e.group)+' · +'+fmtDur(e.duration)+'</span></span>'
        +'<span class="pr">+'+fmtPrice(e.price)+'</span></button>';
    }).join('');
    body='<h4 class="lab">Tratamiento principal</h4>'+svcPicks
      +'<h4 class="lab">Complementos (opcional)</h4>'+extraPicks;
  }else if(bk.step===2){
    var s=bkService();
    body='<p class="muted" style="font-weight:300;line-height:1.6;margin-bottom:20px">'
      +esc(s?s.name:'')+' · '+fmtDur(bkDuration())+' en total · Natalia López Studio</p>'
      +'<h4 class="lab">Elige día</h4>'+daysHtml(bk.date,'bk-date')
      +'<h4 class="lab">Elige hora</h4><div id="bkSlots">'+slotsHtml(bk.date,bkDuration(),bk.time,'bk-time',null)+'</div>'
      +'<div id="bkHint">'+bkHintHtml()+'</div>'
      +(bk.error?'<p class="form-error" role="alert">'+esc(bk.error)+'</p>':'');
  }else{
    var s3=bkService();
    var user3=currentUser();
    body=summaryHtml(s3?s3.name:'', bkExtras().map(function(e){return e.name;}), bk.date, bk.time, bkDuration(), bkTotal(), !!(s3&&s3.desde))
      +holdNoteHtml()
      +policyNoticeHtml()
      +(user3
        ? '<div class="contact-box">Reservas con tu cuenta. Revisa tus datos'
          +(remindersAllowed(user3)
            ? ': '+esc(reminderChannelNote(user3.email))
            : '; puedes activar los recordatorios de tus citas en Mi cuenta.')
          +' Si corriges algo, se guardará también en tu perfil.</div>'
          +'<div class="field"><label for="bkName">Nombre completo</label><input id="bkName" autocomplete="name" aria-label="Nombre completo" placeholder="Tu nombre" value="'+esc(bk.nombre)+'"></div>'
          +'<div class="field"><label for="bkPhone">Número de teléfono</label><input id="bkPhone" type="tel" autocomplete="tel" inputmode="tel" aria-label="Número de teléfono" placeholder="600 000 000" value="'+esc(bk.telefono)+'"></div>'
          +'<div class="field"><label for="bkEmail">Correo electrónico</label><input id="bkEmail" type="email" autocomplete="email" inputmode="email" aria-label="Correo electrónico" placeholder="tu@correo.es" value="'+esc(bk.email||'')+'"></div>'
        : '<div class="contact-box"><strong>Ya casi está.</strong> Para confirmar necesitamos identificarte con tu nombre, número de teléfono y correo electrónico. '
          +'Tu selección y el hueco retenido se conservan mientras creas tu cuenta o inicias sesión.</div>')
      +(bk.error?'<p class="form-error" role="alert">'+esc(bk.error)+'</p>':'');
  }
  var canNext = bk.step===1 ? !!bkService() : bk.step===2 ? !!(bk.date&&bk.time) : true;
  var foot='<div class="total-block"><div class="total-lab">Total'+(bkService()&&bkService().desde?' desde':'')+(bkDuration()?' · '+fmtDur(bkDuration()):'')+'</div>'
    +'<span class="foot-svc"><span class="foot-svc-name">'+esc(bkService()?bkService().name:'')+'</span>'
    +'<small class="foot-svc-meta">'+esc((bkDuration()?fmtDur(bkDuration())+' · ':'')+'Total'+(bkService()&&bkService().desde?' desde':''))+'</small></span>'
    +'<div class="total-val">'+fmtPrice(bkTotal())+'</div></div><span class="spacer"></span><div class="foot-actions">'
    +(bk.step>1?'<button class="btn btn-ghost" data-action="bk-back">Atrás</button>':'')
    +(bk.step<3
      ? '<button class="btn btn-solid" data-action="bk-next" '+(canNext?'':'disabled')+'>Continuar</button>'
      : '<button class="btn btn-solid" data-action="bk-confirm" '+(bk.confirming?'disabled':'')+'>'
        +(bk.confirming?'Confirmando…':currentUser()?'Confirmar reserva':'Identifícate para confirmar')+'</button>')
    +'</div>';

  /* Cambio de paso: fundido/deslizamiento breve del contenido, sin
     reconstruir la hoja ni repetir la animación de apertura */
  var stepChanged=wasOpen&&bk._step!==bk.step;
  var bodyCls='modal-body'+(stepChanged?(bk._dir<0?' step-in-b':' step-in-f'):'');
  bk._step=bk.step;
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal fixed-h" role="dialog" aria-modal="true" aria-label="Reservar cita">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Reserva</p><h2>'+headLabels[bk.step-1]+'</h2></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div>'+stepper+'</div>'
    +'<div class="'+bodyCls+'">'+body+'</div>'
    +'<div class="modal-foot">'+foot+'</div>'
    +'</div></div>';
  if(prevScroll){ var nb=root.querySelector('.modal-body'); if(nb) nb.scrollTop=prevScroll; }
  finishModalRender(root,wasOpen,stepChanged);
}

function bkHintHtml(){
  var txt=(bk.date&&bk.time)?'Hora seleccionada: '+bk.time:'Elige fecha y hora para continuar.';
  return '<p class="hint" style="margin-top:20px">'+esc(txt)+'</p>';
}

/* ---------- Actualizaciones en sitio al cambiar la selección ----------
   No se re-renderiza el modal: se tocan solo las clases .sel, el total,
   los huecos y el botón de continuar. Así el nodo del modal, su posición
   y el scroll interno se mantienen y no hay salto. */
function markSelected(selector, attr, value){
  var nodes=document.querySelectorAll(selector);
  for(var i=0;i<nodes.length;i++){
    nodes[i].classList.toggle('sel', nodes[i].getAttribute(attr)===value);
  }
}
function updateBkTotals(){
  var lab=document.querySelector('.modal-foot .total-lab');
  var val=document.querySelector('.modal-foot .total-val');
  if(lab) lab.textContent='Total'+(bkService()&&bkService().desde?' desde':'')+(bkDuration()?' · '+fmtDur(bkDuration()):'');
  if(val) val.textContent=fmtPrice(bkTotal());
  var svcName=document.querySelector('.foot-svc-name');
  var svcMeta=document.querySelector('.foot-svc-meta');
  if(svcName) svcName.textContent=bkService()?bkService().name:'';
  if(svcMeta) svcMeta.textContent=(bkDuration()?fmtDur(bkDuration())+' · ':'')
    +'Total'+(bkService()&&bkService().desde?' desde':'');
}
function updateBkPicks(){
  markSelected('[data-action="bk-service"]','data-id',bk.serviceId);
  var nodes=document.querySelectorAll('[data-action="bk-extra"]');
  for(var i=0;i<nodes.length;i++){
    var sel=bk.extraIds.indexOf(nodes[i].getAttribute('data-id'))!==-1;
    nodes[i].classList.toggle('sel',sel);
    nodes[i].setAttribute('aria-pressed',sel?'true':'false');
    var check=nodes[i].querySelector('.check');
    if(check) check.textContent=sel?'✓':'';
  }
  updateBkTotals();
  var next=document.querySelector('[data-action="bk-next"]');
  if(next) next.disabled=!bkService();
}
function updateBkStep2(){
  var hint=document.getElementById('bkHint');
  if(hint) hint.innerHTML=bkHintHtml();
  var next=document.querySelector('[data-action="bk-next"]');
  if(next) next.disabled=!(bk.date&&bk.time);
}

function renderResched(root){
  var b=state.bookings.filter(function(x){return x.id===resched.id;})[0];
  if(!b){ closeModal(); return; }
  var prevBody=root.querySelector('.modal-body');
  var prevScroll=prevBody?prevBody.scrollTop:0;
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h" role="dialog" aria-modal="true" aria-label="Reprogramar cita">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Reprogramar</p><h2>'+esc(b.serviceName)+'</h2>'
    +'<p class="muted" style="font-weight:300;margin-top:4px">Actual: '+esc(longDate(b.date))+' · '+esc(b.time)+'</p></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'+policyNoticeHtml()
    +(canChangeBooking(b)?'':'<p class="form-error" role="alert">'+esc(policyBlockedText(b))+'</p>')
    +'<h4 class="lab">Nuevo día</h4>'+daysHtml(resched.date,'rs-date')
    +'<h4 class="lab">Nueva hora</h4><div id="rsSlots">'+slotsHtml(resched.date,bookingDuration(b),resched.time,'rs-time',b.id)+'</div></div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-ghost" data-action="close-modal">Cancelar</button>'
    +'<button class="btn btn-solid" data-action="rs-confirm" '+((resched.date&&resched.time&&canChangeBooking(b))?'':'disabled')+'>Reprogramar</button>'
    +'</div></div></div></div>';
  if(prevScroll){ var nb=root.querySelector('.modal-body'); if(nb) nb.scrollTop=prevScroll; }
}

/* ---------- Importe cobrado: completar / asignar / editar ----------
   Al completar se confirma el importe con el total previsto precargado
   y editable; también se puede completar sin asignar y hacerlo después
   desde Estadísticas. 0,00 € registra una cortesía. Solo administración. */
var cobro=null; /* {id, mode:'complete'|'assign'|'edit', value, error} */
function openCobro(id,mode){
  var b=bookingById(id);
  if(!b) return;
  cobro={id:id,mode:mode||'assign',
    value:moneyInputValue(hasCobro(b)?b.cobrado:b.total),error:''};
  renderModal();
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches) return;
  var input=document.getElementById('cobroInput');
  if(input){ input.focus(); input.select(); }
}
function renderCobroModal(root){
  var b=bookingById(cobro.id);
  if(!b){ cobro=null; closeModal(); return; }
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  var title=cobro.mode==='complete'?'Completar cita y registrar cobro'
    :cobro.mode==='edit'?'Editar importe cobrado':'Asignar importe cobrado';
  var primary=cobro.mode==='complete'?'Completar y guardar cobro':'Guardar cobro';
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal small fixed-h" role="dialog" aria-modal="true" aria-label="'+esc(title)+'">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Ventas · solo administración</p>'
    +'<h2>'+esc(title)+'</h2>'
    +'<p class="muted" style="font-weight:300;margin-top:4px">'+esc(b.nombre)+' · '+esc(b.serviceName)
    +(b.extraNames&&b.extraNames.length?' · '+esc(b.extraNames.join(' · ')):'')
    +'<br>'+esc(longDate(b.date))+' · '+esc(b.time)+' · código '+esc(b.id)+'</p></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'
    +'<div class="adm-summary" style="margin-top:0"><span><span class="k">Total previsto</span><br>'
    +'<span class="v">'+fmtMoney(b.total)+'</span></span>'
    +'<span class="d">'+(hasCobro(b)
      ? 'Cobrado actualmente: '+fmtMoney(b.cobrado)+' ('+esc(cobroDiffText(b))+')'
      : 'Aún sin importe asignado: no cuenta como venta ni suma ingresos.')+'</span></div>'
    +'<div class="field"><label for="cobroInput">Importe cobrado (€)</label>'
    +'<input id="cobroInput" type="text" inputmode="decimal" autocomplete="off" value="'+esc(cobro.value)+'" '
    +'aria-label="Importe cobrado en euros" placeholder="Ej.: 25,50">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Precargado con el total previsto. '
    +'Ajústalo si cobraste otra cantidad por descuento, bono, propina o ajuste. '
    +'Escribe 0,00 si fue una cortesía: contará como venta sin ingreso. La clienta no ve este dato.</p></div>'
    +(cobro.error?'<p class="form-error" role="alert">'+esc(cobro.error)+'</p>':'')
    +'</div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-ghost" data-action="close-modal">Cancelar</button>'
    +(cobro.mode==='complete'&&!hasCobro(b)
      ? '<button class="btn btn-ghost" data-action="cobro-skip">Completar sin asignar</button>' : '')
    +'<button class="btn btn-solid" data-action="cobro-save">'+esc(primary)+'</button>'
    +'</div></div></div></div>';
}
function finishCompleteBooking(b){
  b.status='completada';
  cancelReminders(b.id);
  annulLateNotice(b.id,'completada',
    'La cita quedó completada desde la Agenda; aviso de retraso anulado.',false);
}
function saveCobro(skip){
  if(!cobro) return;
  var b=bookingById(cobro.id);
  if(!b){ cobro=null; closeModal(); return; }
  if(skip){
    finishCompleteBooking(b);
    saveAll();
    cobro=null;
    closeModal(); renderKeepScroll();
    toast('Cita de '+b.nombre+' completada sin importe: queda como cobro pendiente en Estadísticas');
    return;
  }
  var input=document.getElementById('cobroInput');
  cobro.value=input?input.value:cobro.value;
  var amount=parseMoneyInput(cobro.value);
  if(amount==null||isNaN(amount)){
    cobro.error='Escribe el importe cobrado en euros, sin negativos: por ejemplo 25,50. Para una cortesía escribe 0,00.';
    renderModal(true);
    var again=document.getElementById('cobroInput');
    if(again) again.focus();
    return;
  }
  var wasComplete=cobro.mode==='complete';
  if(wasComplete) finishCompleteBooking(b);
  setCobro(b,amount);
  saveAll();
  cobro=null;
  closeModal(); renderKeepScroll();
  toast((wasComplete?'Cita completada y venta registrada: ':'Cobro guardado: ')
    +b.nombre+' · '+fmtMoney(amount)
    +(amount===0?' · cortesía':' · '+cobroDiffText(b)));
}

/* ---------- Asignar / editar cita desde la Agenda ----------
   El formulario se actualiza en sitio (total, duración y huecos) sin
   re-renderizar el modal, igual que la reserva pública: sin saltos. */
var adm=null;
function admService(){ return adm&&adm.serviceId?svcById(adm.serviceId):null; }
function admExtras(){ return adm?adm.extraIds.map(extraById).filter(Boolean):[]; }
function admUnchanged(){
  if(!adm||!adm.editingId) return false;
  var b=state.bookings.filter(function(x){return x.id===adm.editingId;})[0];
  if(!b||b.serviceId!==adm.serviceId) return false;
  var a=(b.extraIds||[]).slice().sort().join(','), c=adm.extraIds.slice().sort().join(',');
  return a===c;
}
function admPricing(){
  if(admUnchanged()){
    var b=state.bookings.filter(function(x){return x.id===adm.editingId;})[0];
    return {total:b.total,duration:bookingDuration(b),desde:!!b.desde};
  }
  var s=admService();
  if(!s) return {total:0,duration:0,desde:false};
  return {
    total:s.price+admExtras().reduce(function(a,e){return a+e.price;},0),
    duration:s.duration+admExtras().reduce(function(a,e){return a+e.duration;},0),
    desde:!!s.desde
  };
}
function openAdminBooking(date,time,booking){
  var firstActive=state.services.filter(function(s){return s.active;})[0]||state.services[0];
  if(booking){
    adm={editingId:booking.id,nombre:booking.nombre||'',telefono:booking.telefono||'',email:booking.email||'',
      serviceId:svcById(booking.serviceId)?booking.serviceId:(firstActive?firstActive.id:null),
      extraIds:(booking.extraIds||[]).filter(function(id){return !!extraById(id);}),
      date:booking.date,time:booking.time,notas:booking.notas||'',
      status:booking.status||'confirmada',error:'',
      cobrado:hasCobro(booking)?moneyInputValue(booking.cobrado):'',
      cobroTouched:false,wasCompletada:booking.status==='completada'};
  }else{
    var iso=date||state.agendaDate;
    var svcId=firstActive?firstActive.id:null;
    var dur=firstActive?firstActive.duration:45;
    var start=time||adminStarts(iso,dur,null)[0]||state.avail.open;
    adm={editingId:null,nombre:'',telefono:'',email:'',serviceId:svcId,extraIds:[],
      date:iso,time:start,notas:'',
      status:iso<isoOf(new Date())?'completada':'confirmada',error:'',
      cobrado:'',cobroTouched:false,wasCompletada:false};
  }
  renderModal();
  if(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches) return;
  var nameEl=document.getElementById('admName');
  if(nameEl) nameEl.focus();
}
function admSlotsHtml(){
  var p=admPricing();
  if(!adm.date) return '<p class="hint">Elige una fecha para ver los huecos libres.</p>';
  var admClosure=closureFor(adm.date);
  if(admClosure) return '<p class="hint">Cerrado · '+esc(closureLabel(admClosure))+' ('+esc(closureRangeText(admClosure))
    +'). No se pueden asignar citas en días de cierre: elige otra fecha o ajusta el cierre en Horario.</p>';
  if(!isOpenDay(adm.date)) return '<p class="hint">El estudio cierra ese día ('+esc(longDate(adm.date))+'). Elige otra fecha.</p>';
  var starts=adminStarts(adm.date,p.duration,adm.editingId);
  if(!starts.length) return '<p class="hint">Sin huecos libres ese día para '+fmtDur(p.duration)+'. Prueba con otra fecha o un servicio más corto.</p>';
  return '<div class="slots">'+starts.map(function(t){
    return '<button type="button" class="slot'+(adm.time===t?' sel':'')+'" data-action="adm-slot" data-time="'+t+'">'+t+'</button>';
  }).join('')+'</div>';
}
function admSummaryHtml(){
  var p=admPricing();
  var end=adm.time?toTime(toMin(adm.time)+p.duration):'—';
  return '<span><span class="k">Total'+(p.desde?' desde':'')+'</span><br><span class="v">'+fmtPrice(p.total)+'</span></span>'
    +'<span class="d">'+fmtDur(p.duration)+' · '+(adm.date?esc(longDate(adm.date)):'sin fecha')
    +(adm.time?' · '+esc(adm.time)+' – '+end:'')+'</span>';
}
function renderAdminModal(root){
  var overlayCls='overlay'+(root.querySelector('.modal')?' no-anim':'');
  var editing=adm.editingId?state.bookings.filter(function(x){return x.id===adm.editingId;})[0]:null;
  var svcOptions=state.services.map(function(s){
    return '<option value="'+esc(s.id)+'"'+(adm.serviceId===s.id?' selected':'')+'>'
      +esc(s.name)+' · '+fmtDur(s.duration)+' · '+(s.desde?'desde ':'')+fmtPrice(s.price)+(s.active?'':' (pausado)')+'</option>';
  }).join('');
  var extraPicks=state.extras.map(function(e){
    var sel=adm.extraIds.indexOf(e.id)!==-1;
    return '<button type="button" class="pick'+(sel?' sel':'')+'" data-action="adm-extra" data-id="'+esc(e.id)+'" aria-pressed="'+sel+'">'
      +'<span class="check">'+(sel?'✓':'')+'</span><span><span class="nm">'+esc(e.name)+'</span>'
      +'<span class="sub" style="display:block">'+esc(e.group)+' · +'+fmtDur(e.duration)+'</span></span>'
      +'<span class="pr">+'+fmtPrice(e.price)+'</span></button>';
  }).join('');
  var seen={}, clientOptions='';
  state.users.forEach(function(u){
    if(u.nombre&&!seen[u.nombre.toLowerCase()]){
      seen[u.nombre.toLowerCase()]=1;
      clientOptions+='<option value="'+esc(u.nombre)+'">'+esc(fmtPhone(u.telefono))+' · '+esc(u.email)+'</option>';
    }
  });
  state.bookings.forEach(function(b){
    if(b.nombre&&!seen[b.nombre.toLowerCase()]){
      seen[b.nombre.toLowerCase()]=1;
      clientOptions+='<option value="'+esc(b.nombre)+'">'+esc(b.telefono||'')+(b.email?' · '+esc(b.email):'')+'</option>';
    }
  });
  var statusOptions=[['confirmada','Confirmada'],['completada','Completada'],['cancelada','Cancelada']]
    .map(function(o){return '<option value="'+o[0]+'"'+(adm.status===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('');
  root.innerHTML='<div class="'+overlayCls+'" data-action="overlay"><div class="modal fixed-h" role="dialog" aria-modal="true" aria-label="'+(editing?'Editar cita':'Asignar cita')+'">'
    +'<div class="modal-head"><div class="row"><div><p class="eyebrow">Agenda</p>'
    +'<h2>'+(editing?'Editar cita':'Asignar cita')+'</h2>'
    +'<p class="muted" style="font-weight:300;margin-top:4px">'
    +(editing?'Código '+esc(editing.id)+' · reasigna fecha, hora o servicio':'Se guarda en la agenda y bloquea el hueco en la reserva en línea')
    +'</p></div>'
    +'<button class="x-btn" data-action="close-modal" aria-label="Cerrar">✕</button></div></div>'
    +'<div class="modal-body">'
    +'<div class="adm-grid">'
    +'<div class="field" style="margin-top:0"><label for="admName">Clienta</label>'
    +'<input id="admName" list="admClients" autocomplete="off" placeholder="Nombre de la clienta" value="'+esc(adm.nombre)+'" data-adm-field="nombre">'
    +'<datalist id="admClients">'+clientOptions+'</datalist></div>'
    +'<div class="field" style="margin-top:0"><label for="admPhone">Teléfono</label>'
    +'<input id="admPhone" type="tel" inputmode="tel" autocomplete="off" placeholder="600 000 000" value="'+esc(adm.telefono)+'" data-adm-field="telefono"></div>'
    +'<div class="field full"><label for="admEmail">Correo electrónico</label>'
    +'<input id="admEmail" type="email" inputmode="email" autocomplete="off" placeholder="clienta@correo.es" value="'+esc(adm.email||'')+'" data-adm-field="email">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Necesario para programar los recordatorios 24 h, 12 h y 1 h antes y vincular la cita a su cuenta cuando se registre con este correo o teléfono.</p></div>'
    +'<div class="field full"><label for="admService">Servicio</label>'
    +'<select id="admService" data-adm-field="serviceId">'+svcOptions+'</select></div>'
    +'<div class="field"><label for="admDate">Fecha</label>'
    +'<input id="admDate" type="date" value="'+esc(adm.date||'')+'" data-adm-field="date"></div>'
    +'<div class="field"><label for="admTime">Hora de inicio</label>'
    +'<input id="admTime" type="time" step="300" value="'+esc(adm.time||'')+'" data-adm-field="time"></div>'
    +'<div class="field full"><label for="admStatus">Estado</label>'
    +'<select id="admStatus" data-adm-field="status">'+statusOptions+'</select></div>'
    +'<div class="field full"><label for="admCobro">Importe cobrado (€) · solo administración</label>'
    +'<input id="admCobro" type="text" inputmode="decimal" autocomplete="off" data-adm-field="cobrado" '
    +'value="'+esc(adm.cobrado||(!adm.editingId&&adm.status==='completada'?moneyInputValue(admPricing().total):''))+'" '
    +'placeholder="Previsto: '+esc(moneyInputValue(admPricing().total))+' €" aria-label="Importe cobrado en euros">'
    +'<p class="muted" style="font-size:12.5px;margin-top:7px;font-weight:300">Al marcar la cita como completada se precarga el total previsto y puedes ajustarlo '
    +'(descuento, bono, propina). Déjalo vacío si aún no se ha cobrado: quedará como cobro pendiente en Estadísticas. '
    +'Escribe 0,00 para una cortesía. Solo cuenta como venta si la cita está completada, y la clienta no ve este dato.</p></div>'
    +'</div>'
    +'<h4 class="lab">Huecos libres ese día</h4><div id="admSlots">'+admSlotsHtml()+'</div>'
    +'<h4 class="lab">Complementos (opcional)</h4>'+extraPicks
    +'<div class="field"><label for="admNotes">Notas internas</label>'
    +'<textarea id="admNotes" rows="2" placeholder="Preferencias, diseño, avisos…" data-adm-field="notas">'+esc(adm.notas)+'</textarea></div>'
    +'<div class="adm-summary" id="admSummary">'+admSummaryHtml()+'</div>'
    +'<div id="admError">'+(adm.error?'<p class="form-error">'+esc(adm.error)+'</p>':'')+'</div>'
    +'</div>'
    +'<div class="modal-foot"><span class="spacer"></span><div class="foot-actions">'
    +'<button class="btn btn-ghost" data-action="close-modal">Cancelar</button>'
    +'<button class="btn btn-solid" data-action="adm-save">'+(editing?'Guardar cambios':'Asignar cita')+'</button>'
    +'</div></div></div></div>';
}
function updateAdmInPlace(){
  if(!adm) return;
  /* Al pasar a completada (o cambiar el servicio antes de tocar el
     importe) se precarga el total previsto, editable, sin saltos. */
  var cobroEl=document.getElementById('admCobro');
  if(cobroEl){
    cobroEl.placeholder='Previsto: '+moneyInputValue(admPricing().total)+' €';
    if(adm.status==='completada'&&!adm.wasCompletada&&!adm.cobroTouched){
      cobroEl.value=moneyInputValue(admPricing().total);
      adm.cobrado=cobroEl.value;
    }
  }
  var slots=document.getElementById('admSlots');
  if(slots) slots.innerHTML=admSlotsHtml();
  var summary=document.getElementById('admSummary');
  if(summary) summary.innerHTML=admSummaryHtml();
  var err=document.getElementById('admError');
  if(err) err.innerHTML='';
  adm.error='';
}
function admFail(msg){
  adm.error=msg;
  var err=document.getElementById('admError');
  if(err){
    err.innerHTML='<p class="form-error" role="alert">'+esc(msg)+'</p>';
    err.scrollIntoView({block:'center',behavior:'smooth'});
  }
}
function saveAdminBooking(){
  if(!adm) return;
  var get=function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
  adm.nombre=get('admName'); adm.telefono=get('admPhone'); adm.email=normalizeEmail(get('admEmail'));
  adm.serviceId=get('admService')||adm.serviceId;
  adm.date=get('admDate'); adm.time=get('admTime');
  adm.status=get('admStatus')||'confirmada'; adm.notas=get('admNotes');
  adm.cobrado=get('admCobro');
  var cobradoAmount=parseMoneyInput(adm.cobrado);
  if(isNaN(cobradoAmount)){
    return admFail('El importe cobrado debe ser una cantidad en euros sin negativos, por ejemplo 25,50. Déjalo vacío si aún no se ha cobrado o escribe 0,00 para una cortesía.');
  }
  var s=admService(), p=admPricing();
  if(adm.nombre.length<2) return admFail('Escribe el nombre de la clienta.');
  if(!validPhone(adm.telefono)) return admFail('Escribe un teléfono válido, por ejemplo 600 000 000.');
  if(!validEmail(adm.email)) return admFail('Escribe el correo electrónico de la clienta: lo necesitamos para los recordatorios y para vincular su cuenta.');
  if(!s) return admFail('Elige un servicio de la carta.');
  if(!adm.date||!/^\d{4}-\d{2}-\d{2}$/.test(adm.date)) return admFail('Elige una fecha válida.');
  if(!adm.time||!/^\d{2}:\d{2}$/.test(adm.time)) return admFail('Elige una hora de inicio.');
  var start=toMin(adm.time), end=start+p.duration;
  if(adm.status==='confirmada'){
    var saveClosure=closureFor(adm.date);
    if(saveClosure) return admFail('No se puede guardar: el estudio está cerrado el '+longDate(adm.date)
      +' ('+closureLabel(saveClosure)+', '+closureRangeText(saveClosure)+'). Elige otra fecha o ajusta el cierre en Horario.');
    if(!isOpenDay(adm.date)) return admFail('El estudio cierra el '+longDate(adm.date)+'. Elige un día abierto o cambia el estado.');
    if(start<toMin(state.avail.open)||end>toMin(state.avail.close)){
      return admFail('La cita ('+adm.time+' – '+toTime(end)+') queda fuera del horario '+state.avail.open+' – '+state.avail.close+'.');
    }
    var clash=findOverlap(adm.date,start,p.duration,adm.editingId);
    if(clash){
      return admFail(clash.hold
        ? 'Ese hueco está retenido temporalmente mientras una clienta confirma su reserva en línea. Elige otro hueco o espera unos minutos.'
        : 'Solapa con la cita de '+clash.nombre+' ('+clash.time+' – '+bookingEnd(clash)+', '+clash.serviceName+'). Elige otro hueco.');
    }
  }
  var keep=admUnchanged();
  var existing=adm.editingId?state.bookings.filter(function(x){return x.id===adm.editingId;})[0]:null;
  var data={
    serviceId:s.id,
    serviceName:keep?existing.serviceName:s.name,
    extraIds:adm.extraIds.slice(),
    extraNames:keep?existing.extraNames:admExtras().map(function(e){return e.name;}),
    date:adm.date,time:adm.time,duration:p.duration,total:p.total,desde:p.desde,
    nombre:adm.nombre,telefono:normalizePhone(adm.telefono),email:adm.email,
    notas:adm.notas,status:adm.status,
    cobrado:cobradoAmount,
    cobradoAt:cobradoAmount==null?null
      :(existing&&existing.cobrado===cobradoAmount&&existing.cobradoAt?existing.cobradoAt:Date.now())
  };
  var linkedUser=userByEmail(adm.email)||userByPhone(adm.telefono);
  data.userId=linkedUser?linkedUser.id:(existing?existing.userId||null:null);
  var saved;
  var prevWhen=existing?{date:existing.date,time:existing.time}:null;
  if(existing){
    var calChanged=existing.date!==data.date||existing.time!==data.time;
    Object.keys(data).forEach(function(k){ existing[k]=data[k]; });
    if(calChanged) existing.calSeq=(+existing.calSeq||0)+1;
    saved=existing;
  }else{
    saved=data;
    saved.id=uid('NL'); saved.origen='admin'; saved.created=Date.now(); saved.calSeq=0;
    state.bookings.push(saved);
  }
  if(saved.status==='confirmada') scheduleReminders(saved);
  else cancelReminders(saved.id);
  if(existing){
    if(saved.status!=='confirmada'){
      annulLateNotice(saved.id,saved.status==='cancelada'?'cancelada':'completada',
        'La cita quedó '+statusLabel(saved.status).toLowerCase()+' desde la Agenda; aviso de retraso anulado.',false);
    }else if(prevWhen&&(prevWhen.date!==saved.date||prevWhen.time!==saved.time)){
      syncLateNoticeAfterBookingChange(saved,
        'Cita modificada desde la Agenda a '+longDate(saved.date)+' · '+saved.time
        +'; el aviso de retraso se mantiene para la nueva hora.',false);
    }else{
      syncLateNoticeAfterBookingChange(saved,'Datos de la cita actualizados desde la Agenda.',false);
    }
  }
  saveAll();
  state.agendaDate=saved.date;
  state.adminTab='agenda';
  state.agendaConfirm=null;
  closeModal();
  renderKeepScroll();
  toast((existing?'Cita actualizada: ':'Cita asignada: ')+saved.nombre+' · '+longDate(saved.date)+' · '+saved.time);
}

function confirmBooking(){
  if(!bk||bk.confirming) return;
  var user=currentUser();
  if(!user){
    var pending=pendingBookingSnapshot();
    var notice='Tu selección se conserva. Identifícate con tu nombre, teléfono y correo para confirmar la reserva'
      +(pending.holdExpiresAt&&pending.holdExpiresAt>Date.now()
        ? '; el hueco queda retenido para ti hasta las '+holdExpiryText(pending.holdExpiresAt)+'.'
        : '.');
    bk=null;
    openAuth('registro',{booking:pending},notice);
    return;
  }
  var get=function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
  bk.nombre=get('bkName').replace(/\s+/g,' ');
  bk.telefono=get('bkPhone');
  bk.email=normalizeEmail(get('bkEmail'));
  if(bk.nombre.length<2){ bk.error='Escribe tu nombre completo para confirmar la reserva.'; renderModal(true); return; }
  if(!validPhone(bk.telefono)){ bk.error='Escribe un número de teléfono válido, por ejemplo 600 000 000.'; renderModal(true); return; }
  if(!validEmail(bk.email)){ bk.error='Escribe un correo electrónico válido.'; renderModal(true); return; }
  var emailOwner=userByEmail(bk.email);
  if(emailOwner&&emailOwner.id!==user.id){ bk.error='Ese correo ya pertenece a otra cuenta. Usa el correo de tu cuenta o corrígelo en tu perfil.'; renderModal(true); return; }
  var phoneOwner=userByPhone(bk.telefono);
  if(phoneOwner&&phoneOwner.id!==user.id){ bk.error='Ese teléfono ya pertenece a otra cuenta. Usa tu número o corrígelo en tu perfil.'; renderModal(true); return; }

  var finish=function(){
    /* Revalidar hueco por si la disponibilidad cambió mientras tanto;
       nuestra propia retención no bloquea la confirmación. */
    if(availableSlots(bk.date,bkDuration(),bk.holdBusyId).indexOf(bk.time)===-1){
      var bkClosure=closureFor(bk.date);
      bk.step=2; bk.time=null;
      bk.error=bkClosure
        ? 'El estudio estará cerrado ese día ('+closureLabel(bkClosure)+'). Elige otra fecha.'
        : 'Ese hueco acaba de ocuparse. Elige otra hora; tu tratamiento y complementos se conservan.';
      clearBkHold(true);
      renderModal(true);
      return;
    }
    user.nombre=bk.nombre;
    user.telefono=normalizePhone(bk.telefono);
    user.email=bk.email;
    var s=bkService();
    var booking={
      id:uid('NL'), serviceId:s.id, serviceName:s.name,
      extraIds:bk.extraIds.slice(), extraNames:bkExtras().map(function(e){return e.name;}),
      date:bk.date, time:bk.time, duration:bkDuration(), total:bkTotal(), desde:!!s.desde,
      nombre:user.nombre, telefono:user.telefono, email:user.email, userId:user.id,
      origen:'online', status:'confirmada', created:Date.now(), calSeq:0,
      cobrado:null, cobradoAt:null
    };
    state.bookings.push(booking);
    var created=scheduleReminders(booking);
    var done=function(savedBooking){
      clearBkHold(false);
      bk.confirming=false;
      bk.done=savedBooking||booking;
      bk.doneReminders=created;
      bk.error='';
      bk.offerInstall=shouldOfferInstallAfterBooking();
      renderNav();
      renderModal();
    };
    if(!isReal()){
      saveAll();
      done(booking);
      return;
    }
    bk.confirming=true;
    renderModal(true);
    syncNow().then(function(r){
      if(r&&r.ok){
        var saved=state.bookings.filter(function(x){return x.id===booking.id;})[0]||booking;
        done(saved);
        return;
      }
      /* El servidor no confirmó: no mostramos una reserva falsa. */
      state.bookings=state.bookings.filter(function(x){return x.id!==booking.id;});
      bk.confirming=false;
      bk.step=2; bk.time=null;
      bk.error=(r&&r.data&&r.data.error)
        ? String(r.data.error)
        : 'No hemos podido confirmar la reserva. Revisa tu conexión y elige de nuevo la hora.';
      clearBkHold(true);
      reloadBootstrap(false).then(function(){ renderModal(true); });
    });
  };

  if(bkHoldActive()){ finish(); return; }
  bk.confirming=true;
  renderModal(true);
  createBkHold().then(function(){
    bk.confirming=false;
    finish();
  }).catch(function(err){
    bk.confirming=false;
    bk.step=2; bk.time=null;
    bk.error=err.message||'Ese hueco ya no está disponible. Elige otra hora.';
    if(isReal()) reloadBootstrap(false).then(function(){ renderModal(true); });
    else renderModal(true);
  });
}

/* ---------- Cierres: guardar con validación y aviso de citas afectadas ---------- */
function readClosureDraft(){
  var get=function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
  state.closureDraft={start:get('closureStart'),end:get('closureEnd'),
    reason:get('closureReason')||'Vacaciones',note:get('closureNote').slice(0,120)};
  return state.closureDraft;
}
function validateClosure(draft,editingId){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(draft.start)) return 'Elige la fecha de inicio del cierre.';
  var end=draft.end||draft.start;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(end)) return 'La fecha de fin no es válida.';
  if(end<draft.start) return 'La fecha de fin ('+longDate(end)+') es anterior a la de inicio ('+longDate(draft.start)+'). Corrige el tramo.';
  var days=Math.round((parseIso(end)-parseIso(draft.start))/86400000)+1;
  if(days>366) return 'El tramo es demasiado largo ('+days+' días). Revisa las fechas: máximo un año por cierre.';
  if(['Vacaciones','Festivo','Otro'].indexOf(draft.reason)===-1) return 'Elige un motivo: Vacaciones, Festivo u Otro.';
  var overlap=state.closures.filter(function(c){
    return c.id!==editingId&&draft.start<=c.end&&end>=c.start;
  })[0];
  if(overlap) return 'Este cierre se solapa con otro ya guardado: '+closureRangeText(overlap)
    +' ('+closureLabel(overlap)+'). Edita ese cierre o elige fechas que no se pisen.';
  return '';
}
function persistClosure(payload){
  if(state.closureEditingId){
    var existing=state.closures.filter(function(c){return c.id===state.closureEditingId;})[0];
    if(existing){ existing.start=payload.start; existing.end=payload.end; existing.reason=payload.reason; existing.note=payload.note; }
  }else{
    state.closures.push({id:uid('cie').toLowerCase(),start:payload.start,end:payload.end,reason:payload.reason,note:payload.note});
  }
  state.closures.sort(function(a,b){return a.start.localeCompare(b.start);});
  var wasEditing=!!state.closureEditingId;
  state.closureDraft={start:'',end:'',reason:'Vacaciones',note:''};
  state.closureEditingId=null; state.closureError=''; state.closurePending=null; state.closureDeleteId=null;
  saveAll(); renderKeepScroll();
  toast((wasEditing?'Cierre actualizado: ':'Cierre guardado: ')+closureRangeText(payload)+' · '+payload.reason
    +'. Esos días ya no aceptan reservas.');
}
function attemptSaveClosure(){
  var draft=readClosureDraft();
  var payload={start:draft.start,end:draft.end||draft.start,reason:draft.reason,note:draft.note};
  var error=validateClosure(draft,state.closureEditingId);
  state.closurePending=null;
  if(error){ state.closureError=error; renderKeepScroll(); return; }
  state.closureError='';
  var affected=closureAffected(payload.start,payload.end);
  if(affected.length){
    state.closurePending={payload:payload,affected:affected};
    renderKeepScroll();
    var warn=document.querySelector('.closure-warning');
    if(warn) warn.scrollIntoView({block:'center',behavior:'smooth'});
    return;
  }
  persistClosure(payload);
}

/* ---------- Imagen de servicio: subida comprimida y enlace por URL ---------- */
function readNewSvcDraft(){
  var get=function(id){ var el=document.getElementById(id); return el?el.value:''; };
  if(!document.getElementById('newSvcName')) return state.newSvcDraft;
  state.newSvcDraft={name:get('newSvcName'),cat:get('newSvcCat')||'Manicura',
    price:get('newSvcPrice'),dur:get('newSvcDur'),desc:get('newSvcDesc'),
    tag:get('newSvcTag').trim().slice(0,48),url:get('newSvcUrl')};
  return state.newSvcDraft;
}
/* Galería: borrador de alta, errores e imagen con control de espacio */
function readGalleryDraft(){
  var get=function(id){ var el=document.getElementById(id); return el?el.value:''; };
  if(!document.getElementById('galNewTitle')) return state.newGalleryDraft;
  state.newGalleryDraft={
    title:get('galNewTitle'), category:get('galNewCategory')||'Manicura',
    serviceId:get('galNewService'), alt:get('galNewAlt'), url:get('galNewUrl'),
    visible:state.newGalleryDraft.visible!==false
  };
  return state.newGalleryDraft;
}
function setGalleryImageError(id,msg){
  if(id==='__new') state.newGalleryImageError=msg;
  else state.galleryImageError=msg?{id:id,msg:msg}:null;
  renderKeepScroll();
}
function saveGallerySlideImage(id,src){
  var g=gallerySlideById(id);
  if(!g) return false;
  var prevImage=g.image||'', prevSample=!!g.sample;
  g.image=src;
  g.sample=!src;
  if(!store.set('gallery',state.gallery)){
    g.image=prevImage; g.sample=prevSample;
    store.set('gallery',state.gallery);
    setGalleryImageError(id,'No queda espacio en este navegador para guardar la foto. Quita alguna imagen o enlázala por URL.');
    return false;
  }
  saveAll();
  return true;
}
function validImageUrl(url){
  try{
    var u=new URL(url);
    return (u.protocol==='http:'||u.protocol==='https:')&&url.length<=2000;
  }catch(e){ return false; }
}
function setImageError(id,msg){
  if(id==='__new'){ state.newSvcImageError=msg; }
  else state.imageError=msg?{id:id,msg:msg}:null;
  renderKeepScroll();
}
function processImageFile(file,onOk,onError){
  if(!file) return;
  var okTypes=['image/jpeg','image/png','image/webp','image/gif'];
  if(okTypes.indexOf(file.type)===-1&&!/^image\//.test(file.type)){
    onError('Ese archivo no es una imagen válida. Sube un JPG, PNG, WebP o GIF.');
    return;
  }
  if(file.size>12*1024*1024){
    onError('La imagen pesa '+(file.size/1048576).toFixed(1)+' MB: demasiado grande. Elige una de menos de 12 MB.');
    return;
  }
  var reader=new FileReader();
  reader.onerror=function(){ onError('No se pudo leer el archivo. Inténtalo con otra imagen.'); };
  reader.onload=function(){
    var img=new Image();
    img.onerror=function(){ onError('No se pudo abrir esa imagen: puede estar dañada o en un formato no compatible.'); };
    img.onload=function(){
      var maxW=1200,maxH=900;
      var scale=Math.min(1,maxW/img.naturalWidth,maxH/img.naturalHeight);
      var w=Math.max(1,Math.round(img.naturalWidth*scale));
      var h=Math.max(1,Math.round(img.naturalHeight*scale));
      var canvas=document.createElement('canvas');
      var dataUrl='';
      var attempts=[[w,h,.82],[Math.round(w*.75),Math.round(h*.75),.74],[Math.round(w*.5),Math.round(h*.5),.66]];
      for(var i=0;i<attempts.length;i++){
        canvas.width=attempts[i][0]; canvas.height=attempts[i][1];
        var ctx=canvas.getContext('2d');
        ctx.fillStyle='#FAF7F0'; ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        dataUrl=canvas.toDataURL('image/jpeg',attempts[i][2]);
        if(dataUrl.length<1500000) break;
      }
      if(!dataUrl||dataUrl.length>=1900000){
        onError('La imagen sigue siendo demasiado pesada tras comprimirla. Prueba con una más ligera.');
        return;
      }
      onOk(dataUrl);
    };
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
}
function preloadImageUrl(url,onOk,onError){
  var img=new Image(), done=false;
  var timer=setTimeout(function(){
    if(done) return; done=true;
    onError('La URL tarda demasiado en responder. Comprueba el enlace o sube la imagen desde tu dispositivo.');
  },9000);
  img.onload=function(){ if(done) return; done=true; clearTimeout(timer); onOk(url); };
  img.onerror=function(){
    if(done) return; done=true; clearTimeout(timer);
    onError('No se pudo cargar ninguna imagen desde esa URL. Comprueba que sea un enlace directo a una imagen (https://…) y que sea pública.');
  };
  img.src=url;
}
function saveServiceImage(id,src){
  var s=svcById(id);
  if(!s) return false;
  var prev=s.image||'';
  s.image=src;
  if(!store.set('services',state.services)){
    s.image=prev;
    store.set('services',state.services);
    setImageError(id,'No queda espacio en este navegador para guardar la imagen. Quita alguna imagen de otro servicio o enlázala por URL.');
    return false;
  }
  saveAll();
  return true;
}


/* ---------- Perfil de clienta ---------- */
function saveProfile(){
  var user=currentUser();
  if(!user) return;
  var get=function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
  var nombre=get('pfName').replace(/\s+/g,' ');
  var telefono=get('pfPhone');
  var email=normalizeEmail(get('pfEmail'));
  state.profileMsg=''; state.profileError='';
  if(nombre.length<2){ state.profileError='Escribe tu nombre completo.'; renderKeepScroll(); return; }
  if(!validPhone(telefono)){ state.profileError='Escribe un número de teléfono válido, por ejemplo 600 000 000.'; renderKeepScroll(); return; }
  if(!validEmail(email)){ state.profileError='Escribe un correo electrónico válido.'; renderKeepScroll(); return; }
  var emailOwner=userByEmail(email);
  if(emailOwner&&emailOwner.id!==user.id){ state.profileError='Ese correo ya pertenece a otra cuenta.'; renderKeepScroll(); return; }
  var phoneOwner=userByPhone(telefono);
  if(phoneOwner&&phoneOwner.id!==user.id){ state.profileError='Ese teléfono ya pertenece a otra cuenta.'; renderKeepScroll(); return; }
  user.nombre=nombre;
  user.telefono=normalizePhone(telefono);
  user.email=email;
  /* Las citas y los recordatorios futuros usan los datos nuevos */
  ownBookings(user).forEach(function(b){
    b.nombre=user.nombre; b.telefono=user.telefono; b.email=user.email;
    var notice=activeLateNotice(b.id);
    if(notice) notifSnapshot(notice,b);
  });
  linkBookingsToUser(user);
  syncUserReminders(user);
  saveAll();
  state.profileMsg='Datos guardados.'+(remindersAllowed(user)?' Tus avisos irán a '+user.email+'.':'');
  renderKeepScroll();
  toast('Perfil actualizado');
}
function changeProfilePassword(){
  var user=currentUser();
  if(!user) return;
  var nowEl=document.getElementById('pfPassNow');
  var newEl=document.getElementById('pfPassNew');
  var nowPass=nowEl?nowEl.value:'';
  var newPass=newEl?newEl.value:'';
  state.profileMsg=''; state.profileError='';
  if(!nowPass){ state.profileError='Escribe tu contraseña actual para poder cambiarla.'; renderKeepScroll(); return; }
  if(newPass.length<8){ state.profileError='La nueva contraseña debe tener al menos 8 caracteres.'; renderKeepScroll(); return; }
  if(isReal()){
    apiFetch('api/auth/password',{method:'POST',
      body:{current:nowPass,new:newPass,
        currentPassword:nowPass,newPassword:newPass}}).then(function(r){
      if(!r.ok){
        state.profileError=apiMessage(r,'No se pudo cambiar la contraseña. Revisa la actual.');
        state.profileMsg=''; renderKeepScroll(); return;
      }
      state.profileMsg='Contraseña cambiada. La próxima vez entra con la nueva.';
      state.profileError='';
      renderKeepScroll();
      toast('Contraseña actualizada');
    }).catch(function(){
      state.profileError='Sin conexión con el servidor: la contraseña no se ha cambiado.';
      renderKeepScroll();
    });
    return;
  }
  verifyPassword(user,nowPass).then(function(ok){
    if(!ok){
      state.profileError='La contraseña actual no coincide.';
      renderKeepScroll();
      return;
    }
    var salt=randomSalt();
    hashPassword(newPass,salt).then(function(r){
      user.salt=salt; user.hash=r.hash; user.algo=r.algo;
      saveAll();
      state.profileMsg='Contraseña cambiada. La próxima vez entra con la nueva.';
      state.profileError='';
      renderKeepScroll();
      toast('Contraseña actualizada');
    });
  });
}

/* ---------- Acciones globales ---------- */
document.addEventListener('click',function(ev){
  if(!NL_MODE) return; /* aún decidiendo modo real/demo */
  var overlay=ev.target.classList&&ev.target.classList.contains('overlay');
  if(overlay){ closeModal(); return; }
  var el=ev.target.closest('[data-action]');
  if(!el) return;
  var action=el.getAttribute('data-action');
  var id=el.getAttribute('data-id');
  if(['open-booking','open-auth','late-open','resched','rem-preview'].indexOf(action)!==-1) rememberOpener(el);
  if(action==='install-open'&&el.getAttribute('data-source')!=='hoja') rememberOpener(el);
  if(action==='nav'&&el.getAttribute('data-view')==='cuenta'&&!currentUser()) rememberOpener(el);

  if(action==='nav'){
    var targetView=el.getAttribute('data-view');
    if(targetView==='cuenta'&&!currentUser()){ openAuth('registro',null,''); return; }
    state.profileMsg=''; state.profileError='';
    go(targetView);
  }
  else if(action==='open-auth'){ openAuth(el.getAttribute('data-mode')||'registro',null,''); }
  else if(action==='auth-mode'){ readAuthDraft(); auth.mode=el.getAttribute('data-mode'); auth.error=''; auth.info=''; renderModal(true); }
  else if(action==='auth-consent'||action==='auth-rem-consent'){
    /* En sitio, sin re-render: no se pierde la contraseña ni el scroll */
    var key=action==='auth-consent'?'consent':'remConsent';
    auth[key]=!auth[key];
    el.setAttribute('aria-checked',auth[key]?'true':'false');
    var box=el.querySelector('.box');
    if(box) box.textContent=auth[key]?'✓':'';
  }
  else if(action==='auth-submit'){ submitAuth(); }
  else if(action==='pw-toggle'){
    var pwEl=document.getElementById(el.getAttribute('data-target'));
    if(pwEl){
      var show=pwEl.type==='password';
      pwEl.type=show?'text':'password';
      el.textContent=show?'Ocultar':'Mostrar';
      pwEl.focus();
    }
  }
  else if(action==='client-logout'){ logoutClient(); }
  else if(action==='pref-toggle'){
    var pu=currentUser();
    if(pu){
      pu.prefs=normalizePrefs(pu.prefs,pu.consent);
      pu.prefs.recordatorios=!pu.prefs.recordatorios;
      pu.prefs.r24=pu.prefs.r12=pu.prefs.r1=pu.prefs.recordatorios;
      pu.consent=pu.consent||{privacidad:true,at:Date.now()};
      pu.consent.recordatorios=pu.prefs.recordatorios;
      pu.consent.at=Date.now();
      syncUserReminders(pu);
      saveAll();
      state.profileMsg=pu.prefs.recordatorios
        ? 'Recordatorios activados. '+reminderChannelNote(pu.email)
        : 'Recordatorios desactivados: no te enviaremos avisos de tus citas.';
      state.profileError='';
      renderKeepScroll();
    }
  }
  else if(action==='profile-save'){ saveProfile(); }
  else if(action==='profile-password'){ changeProfilePassword(); }
  else if(action==='admin-login'){
    openAuth('login',{admin:true},
      'La administración entra con su cuenta: inicia sesión con el correo de administración del estudio.');
  }
  else if(action==='demo-admin-enter'){
    demoUnlocked=true; refreshUnlocked(); render();
    toast('Backoffice de demostración: los datos se guardan solo en este navegador');
  }
  else if(action==='account-delete-ask'){ state.accountDeleteConfirm=true; renderKeepScroll(); }
  else if(action==='account-delete-no'){ state.accountDeleteConfirm=false; renderKeepScroll(); }
  else if(action==='account-delete-yes'){ deleteMyAccount(); }
  else if(action==='user-create'){ createUserFromForm(); }
  else if(action==='user-edit'){ state.userEditingId=id; state.userDeleteId=null; renderKeepScroll(); }
  else if(action==='user-edit-cancel'){ state.userEditingId=null; renderKeepScroll(); }
  else if(action==='user-save'){ saveUserFromForm(id); }
  else if(action==='user-delete-ask'){ state.userDeleteId=id; renderKeepScroll(); }
  else if(action==='user-delete-no'){ state.userDeleteId=null; renderKeepScroll(); }
  else if(action==='user-delete-yes'){ deleteUser(id); }
  else if(action==='rem-preview'){ remPreview=id; renderModal(); }
  else if(action==='rem-simulate'){
    var sim=state.reminders.filter(function(x){return x.id===id;})[0];
    if(sim){
      sim.simulatedAt=Date.now();
      saveAll();
      remPreview=id;
      renderModal();
      toast('Prueba simulada: no se ha enviado ningún correo real');
    }
  }
  else if(action==='rem-notice-close'){ closeModal(); }
  else if(action==='rem-notice-citas'){ closeModal(); go('citas'); }
  else if(action==='filter'){ state.filter=el.getAttribute('data-filter'); render(); }
  else if(action==='gallery-prev'){ goGallerySlide(state.galleryIndex-1); }
  else if(action==='gallery-next'){ goGallerySlide(state.galleryIndex+1); }
  else if(action==='gallery-dot'){ goGallerySlide(+el.getAttribute('data-index')||0); }
  else if(action==='open-booking'){ openBooking(el.getAttribute('data-service'), el.getAttribute('data-extra')); }
  else if(action==='install-open'){
    openInstall(el.getAttribute('data-platform')||'auto',el.getAttribute('data-source')||'');
  }
  else if(action==='install-invite-accept'){ acceptInstallInvite(); }
  else if(action==='install-invite-native'){ startInviteNativeInstall(); }
  else if(action==='install-invite-dismiss'){ dismissInstallInvite(); }
  else if(action==='install-invite-close'){
    /* «Entendido» en la guía: pausa larga. «Cerrar» tras instalar: sin más */
    finishInstallInvite(!!(installInvite&&installInvite.phase!=='installed'));
  }
  else if(action==='install-invite-citas'){ finishInstallInvite(false); go('citas'); }
  else if(action==='install-native'){
    triggerNativeInstall(installSheet?installSheet.source:'',
      el.getAttribute('data-platform')||detectPwa().os);
  }
  else if(action==='install-copy-link'){ copyInstallLink(); }
  else if(action==='install-share-link'){ shareInstallLink(); }
  else if(action==='install-link-field'){ el.select(); }
  else if(action==='install-close'){ closeInstallSheet(); }
  else if(action==='install-goto-citas'){ installSheet=null; closeModal(true); go('citas'); }
  else if(action==='close-modal'){ closeModal(); }
  else if(action==='goto-citas'){ closeModal(true); go('citas'); }
  else if(action==='late-open'){ openLateNotice(id); }
  else if(action==='late-delay'){
    if(late){
      late.delayMin=+el.getAttribute('data-delay');
      late.plus=el.getAttribute('data-plus')==='1';
      updateLateInPlace();
    }
  }
  else if(action==='late-send'){ submitLateNotice(); }
  else if(action==='late-withdraw-ask'){ state.lateWithdrawTarget=id; state.cancelTarget=null; renderKeepScroll(); }
  else if(action==='late-withdraw-no'){ state.lateWithdrawTarget=null; renderKeepScroll(); }
  else if(action==='late-withdraw-yes'){
    var wb=bookingById(id);
    var wn=annulLateNotice(id,'retirado',
      'La clienta retiró el aviso: llega a su hora'+(wb?' ('+wb.time+')':'')+'.',true);
    state.lateWithdrawTarget=null;
    saveAll(); renderKeepScroll();
    toast(wn?'Aviso retirado: el estudio verá que llegas a tu hora.':'No había ningún aviso activo en esta cita.');
  }
  else if(action==='notif-read'||action==='notif-resolve'){
    var nn=state.notifications.filter(function(x){return x.id===id;})[0];
    if(nn){
      if(action==='notif-read'){
        nn.sinLeer=false; nn.readAt=Date.now();
        if(nn.estado==='sin-leer') nn.estado='leido';
        nn.updatedAt=Date.now();
        pushNotifHistory(nn,'Notificación marcada como leída en el backoffice.');
        saveAll(); renderKeepScroll(); toast('Notificación marcada como leída');
      }else if(nn.estado!=='anulado'){
        nn.estado='resuelto'; nn.sinLeer=false; nn.resolvedAt=Date.now(); nn.updatedAt=Date.now();
        pushNotifHistory(nn,'Notificación marcada como resuelta en el backoffice.');
        saveAll(); renderKeepScroll(); toast('Notificación resuelta: aviso tenido en cuenta');
      }
    }
  }
  else if(action==='notif-goto'){
    var gn=state.notifications.filter(function(x){return x.id===id;})[0];
    var gb=gn?bookingById(gn.bookingId):null;
    if(gb){
      state.adminTab='agenda';
      state.agendaView='dia';
      state.agendaDate=gb.date;
      state.agendaQuery='';
      state.agendaStatus='todas';
      state.agendaConfirm=null;
      state.highlightBookingId=gb.id;
      render();
      var target=document.getElementById('agenda-booking-'+gb.id);
      if(target){
        target.scrollIntoView({block:'center',behavior:'smooth'});
        target.setAttribute('tabindex','-1');
        target.focus({preventScroll:true});
      }
    }else{
      toast('La cita de esta notificación ya no existe en la agenda.');
    }
  }
  else if(action==='notif-edit'){
    var en=state.notifications.filter(function(x){return x.id===id;})[0];
    var eb2=en?bookingById(en.bookingId):null;
    if(eb2){ state.highlightBookingId=eb2.id; openAdminBooking(null,null,eb2); }
    else toast('La cita de esta notificación ya no existe en la agenda.');
  }

  else if(action==='bk-service'){ clearBkHold(true); bk.serviceId=id; bk.time=null; bk.error=''; updateBkPicks(); }
  else if(action==='bk-extra'){
    var i=bk.extraIds.indexOf(id);
    if(i===-1) bk.extraIds.push(id); else bk.extraIds.splice(i,1);
    clearBkHold(true); bk.time=null; bk.error=''; updateBkPicks();
  }
  else if(action==='bk-date'){
    clearBkHold(true); bk.error='';
    bk.date=el.getAttribute('data-date'); bk.time=null;
    markSelected('[data-action="bk-date"]','data-date',bk.date);
    var bkSlots=document.getElementById('bkSlots');
    if(bkSlots) bkSlots.innerHTML=slotsHtml(bk.date,bkDuration(),bk.time,'bk-time',null);
    updateBkStep2();
  }
  else if(action==='bk-time'){
    clearBkHold(true); bk.error='';
    bk.time=el.getAttribute('data-time');
    markSelected('[data-action="bk-time"]','data-time',bk.time);
    updateBkStep2();
  }
  else if(action==='bk-back'){
    bk._dir=-1;
    if(bk.step===3) clearBkHold(true);
    bk.step=Math.max(1,bk.step-1); bk.error=''; renderModal();
  }
  else if(action==='bk-next'){
    bk._dir=1;
    if(bk.step===1&&bkService()){
      bk.step=2; bk.error=''; renderModal();
      var body1=document.querySelector('.modal-body'); if(body1) body1.scrollTop=0;
    }else if(bk.step===2&&bk.date&&bk.time&&!bk.holdBusy){
      bk.holdBusy=true; bk.error='';
      el.disabled=true; el.textContent='Reteniendo hueco…';
      createBkHold().then(function(){
        bk.holdBusy=false; bk.step=3; bk.error=''; renderModal();
        var body2=document.querySelector('.modal-body'); if(body2) body2.scrollTop=0;
      }).catch(function(err){
        bk.holdBusy=false; bk.time=null;
        bk.error=err.message||'Ese hueco ya no está disponible. Elige otra hora.';
        if(isReal()) reloadBootstrap(false).then(function(){ renderModal(true); });
        else renderModal(true);
      });
    }
  }
  else if(action==='bk-confirm'){ confirmBooking(); }

  else if(action==='cancel-ask'){
    var cb=bookingById(id);
    if(cb&&!canChangeBooking(cb)){ toast(policyBlockedText(cb)); return; }
    state.cancelTarget=id; render();
  }
  else if(action==='cancel-no'){ state.cancelTarget=null; render(); }
  else if(action==='cancel-yes'){
    var b=state.bookings.filter(function(x){return x.id===id;})[0];
    if(b&&!canChangeBooking(b)){
      state.cancelTarget=null; render(); toast(policyBlockedText(b)); return;
    }
    var hadLate=!!(b&&activeLateNotice(b.id));
    if(b){
      b.status='cancelada'; cancelReminders(b.id);
      annulLateNotice(b.id,'cancelada','La clienta canceló la cita; aviso de retraso anulado.',true);
      saveAll();
    }
    state.cancelTarget=null; state.lateWithdrawTarget=null; render();
    toast(hadLate?'Cita cancelada y hueco liberado: recordatorios y aviso de retraso anulados':'Cita cancelada y hueco liberado; recordatorios anulados');
  }
  else if(action==='delete-booking'){
    cancelReminders(id);
    annulLateNotice(id,'eliminada','La clienta eliminó la cita de su historial; aviso de retraso anulado.',false);
    state.bookings=state.bookings.filter(function(x){return x.id!==id;});
    saveAll(); render(); toast('Cita eliminada del historial');
  }
  else if(action==='resched'){
    var rcb=bookingById(id);
    if(rcb&&!canChangeBooking(rcb)){ toast(policyBlockedText(rcb)); return; }
    resched={id:id,date:null,time:null}; renderModal();
  }
  else if(action==='rs-date'){
    resched.date=el.getAttribute('data-date'); resched.time=null;
    markSelected('[data-action="rs-date"]','data-date',resched.date);
    var rsBooking=state.bookings.filter(function(x){return x.id===resched.id;})[0];
    var rsSlots=document.getElementById('rsSlots');
    if(rsSlots&&rsBooking) rsSlots.innerHTML=slotsHtml(resched.date,bookingDuration(rsBooking),resched.time,'rs-time',rsBooking.id);
    var rsBtn=document.querySelector('[data-action="rs-confirm"]');
    if(rsBtn) rsBtn.disabled=true;
  }
  else if(action==='rs-time'){
    resched.time=el.getAttribute('data-time');
    markSelected('[data-action="rs-time"]','data-time',resched.time);
    var rsBtn2=document.querySelector('[data-action="rs-confirm"]');
    var rsb2=bookingById(resched.id);
    if(rsBtn2) rsBtn2.disabled=!(rsb2&&canChangeBooking(rsb2));
  }
  else if(action==='rs-confirm'){
    var rb=state.bookings.filter(function(x){return x.id===resched.id;})[0];
    if(rb&&!canChangeBooking(rb)){ toast(policyBlockedText(rb)); return; }
    if(rb&&resched.date&&resched.time){
      var rsClosure=closureFor(resched.date);
      if(rsClosure||availableSlots(resched.date,bookingDuration(rb),rb.id).indexOf(resched.time)===-1){
        resched.time=null;
        renderModal(true);
        toast(rsClosure
          ? 'Cerrado ese día ('+closureLabel(rsClosure)+'): elige otra fecha.'
          : 'Ese hueco ya no está disponible: elige otra hora.');
        return;
      }
      var rsHadLate=!!activeLateNotice(rb.id);
      rb.date=resched.date; rb.time=resched.time; rb.status='confirmada';
      rb.calSeq=(+rb.calSeq||0)+1;
      scheduleReminders(rb);
      if(rsHadLate){
        syncLateNoticeAfterBookingChange(rb,
          'La clienta reprogramó la cita a '+longDate(rb.date)+' · '+rb.time
          +'; el aviso de retraso se mantiene para la nueva hora.',true);
      }
      saveAll();
      closeModal(); render(); toast('Cita reprogramada: '+longDate(rb.date)+' · '+rb.time+'.'
        +(rsHadLate?' Tu aviso de retraso se ha actualizado para la nueva hora y el estudio lo verá en su panel.':'')
        +' Si la tenías en tu calendario, vuelve a añadirla desde Mis citas.');
    }
  }

  else if(action==='admin-tab'){
    if(document.getElementById('closureStart')) readClosureDraft();
    readNewSvcDraft();
    readGalleryDraft();
    state.adminTab=el.getAttribute('data-tab');
    state.agendaConfirm=null;
    state.highlightBookingId=null;
    renderKeepScroll();
    var tabBtn=document.getElementById('tab-'+state.adminTab);
    if(tabBtn) tabBtn.focus({preventScroll:true});
  }
  else if(action==='agenda-prev'||action==='agenda-next'){
    var step=(state.agendaView==='semana'?7:1)*(action==='agenda-next'?1:-1);
    state.agendaDate=addDaysIso(state.agendaDate,step);
    state.agendaConfirm=null;
    state.highlightBookingId=null;
    renderKeepScroll();
  }
  else if(action==='agenda-today'){
    state.agendaDate=isoOf(new Date());
    state.agendaConfirm=null;
    state.highlightBookingId=null;
    renderKeepScroll();
  }
  else if(action==='agenda-view'){
    state.agendaView=el.getAttribute('data-mode');
    state.agendaConfirm=null;
    state.highlightBookingId=null;
    renderKeepScroll();
  }
  else if(action==='agenda-goto-day'){
    state.adminTab='agenda';
    state.agendaView='dia';
    state.agendaDate=el.getAttribute('data-date');
    state.agendaQuery='';
    state.agendaStatus='todas';
    state.agendaConfirm=null;
    state.highlightBookingId=null;
    renderKeepScroll();
  }
  else if(action==='agenda-new'){
    openAdminBooking(el.getAttribute('data-date')||state.agendaDate,el.getAttribute('data-time'),null);
  }
  else if(action==='agenda-gap'){
    openAdminBooking(el.getAttribute('data-date'),el.getAttribute('data-time'),null);
  }
  else if(action==='agenda-edit'){
    var eb=state.bookings.filter(function(x){return x.id===id;})[0];
    if(eb) openAdminBooking(null,null,eb);
  }
  else if(action==='agenda-set-status'){
    var sb=state.bookings.filter(function(x){return x.id===id;})[0];
    if(sb){
      var newStatus=el.getAttribute('data-status');
      if(newStatus==='confirmada'){
        var statusClosure=closureFor(sb.date);
        if(statusClosure){ toast('No se puede confirmar: cerrado ese día ('+closureLabel(statusClosure)+'). Reasigna la cita a otra fecha.'); return; }
        if(!isOpenDay(sb.date)){ toast('No se puede confirmar: el estudio cierra ese día. Reasigna la cita a otra fecha.'); return; }
        var clash2=findOverlap(sb.date,toMin(sb.time),bookingDuration(sb),sb.id);
        if(clash2){ toast('No se puede confirmar: solapa con '+clash2.nombre+' ('+clash2.time+')'); return; }
      }
      var wasVenta2=isVenta(sb);
      sb.status=newStatus;
      if(newStatus==='confirmada') scheduleReminders(sb);
      else{
        cancelReminders(sb.id);
        annulLateNotice(sb.id,newStatus==='cancelada'?'cancelada':'completada',
          'La cita quedó '+statusLabel(newStatus).toLowerCase()+' desde la Agenda; aviso de retraso anulado.',false);
      }
      saveAll(); renderKeepScroll();
      toast('Cita de '+sb.nombre+' marcada como '+statusLabel(newStatus).toLowerCase()
        +(wasVenta2&&newStatus!=='completada'?' · deja de contar como venta en Estadísticas':''));
    }
  }
  else if(action==='agenda-cancel-ask'){ state.agendaConfirm={type:'cancel',id:id}; renderKeepScroll(); }
  else if(action==='agenda-delete-ask'){ state.agendaConfirm={type:'delete',id:id}; renderKeepScroll(); }
  else if(action==='agenda-confirm-no'){ state.agendaConfirm=null; renderKeepScroll(); }
  else if(action==='agenda-cancel-yes'){
    var cb=state.bookings.filter(function(x){return x.id===id;})[0];
    var wasVenta=!!(cb&&isVenta(cb));
    if(cb){
      cb.status='cancelada'; cancelReminders(cb.id);
      annulLateNotice(cb.id,'cancelada','Cita cancelada desde la Agenda; aviso de retraso anulado.',false);
      saveAll();
    }
    state.agendaConfirm=null; renderKeepScroll();
    toast(wasVenta
      ? 'Cita cancelada: deja de contar como venta y su importe sale de los ingresos'
      : 'Cita cancelada; hueco libre y recordatorios anulados');
  }
  else if(action==='agenda-delete-yes'){
    cancelReminders(id);
    annulLateNotice(id,'eliminada','Cita eliminada desde la Agenda; aviso de retraso anulado.',false);
    state.bookings=state.bookings.filter(function(x){return x.id!==id;});
    if(state.highlightBookingId===id) state.highlightBookingId=null;
    saveAll(); state.agendaConfirm=null; renderKeepScroll(); toast('Cita eliminada de la agenda');
  }
  else if(action==='agenda-clear-search'){
    state.agendaQuery='';
    renderKeepScroll();
    var searchEl=document.getElementById('agendaSearch');
    if(searchEl) searchEl.focus({preventScroll:true});
  }
  else if(action==='adm-extra'){
    var ai=adm.extraIds.indexOf(id);
    if(ai===-1) adm.extraIds.push(id); else adm.extraIds.splice(ai,1);
    var sel2=adm.extraIds.indexOf(id)!==-1;
    el.classList.toggle('sel',sel2);
    el.setAttribute('aria-pressed',sel2?'true':'false');
    var checkEl=el.querySelector('.check');
    if(checkEl) checkEl.textContent=sel2?'✓':'';
    updateAdmInPlace();
  }
  else if(action==='adm-slot'){
    adm.time=el.getAttribute('data-time');
    var timeEl=document.getElementById('admTime');
    if(timeEl) timeEl.value=adm.time;
    markSelected('[data-action="adm-slot"]','data-time',adm.time);
    var summaryEl=document.getElementById('admSummary');
    if(summaryEl) summaryEl.innerHTML=admSummaryHtml();
  }
  else if(action==='adm-save'){ saveAdminBooking(); }
  else if(action==='agenda-complete'){ openCobro(id,'complete'); }
  else if(action==='cobro-open'){ openCobro(id,el.getAttribute('data-mode')||'assign'); }
  else if(action==='cobro-save'){ saveCobro(false); }
  else if(action==='cobro-skip'){ saveCobro(true); }
  else if(action==='stats-period'){
    state.statsPeriod=el.getAttribute('data-period');
    if(state.statsPeriod==='personalizado'&&(!state.statsFrom||!state.statsTo)){
      var todayIso2=isoOf(new Date());
      state.statsFrom=addDaysIso(todayIso2,-29);
      state.statsTo=todayIso2;
    }
    state.statsBucket=null;
    renderKeepScroll();
  }
  else if(action==='stats-custom-apply'){
    var fromEl=document.getElementById('statsFromInput');
    var toEl=document.getElementById('statsToInput');
    var fromV=fromEl?fromEl.value:'', toV=toEl?toEl.value:'';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(fromV)||!/^\d{4}-\d{2}-\d{2}$/.test(toV)||fromV>toV){
      toast('Elige un rango válido: la fecha inicial debe ser anterior o igual a la final');
      return;
    }
    state.statsFrom=fromV; state.statsTo=toV; state.statsBucket=null;
    renderKeepScroll();
    toast('Estadísticas del '+rangeText(fromV,toV));
  }
  else if(action==='stats-bucket'){
    var bi=parseInt(el.getAttribute('data-i'),10);
    state.statsBucket=(state.statsBucket===bi?null:bi);
    renderKeepScroll();
  }
  else if(action==='stats-goto-pendientes'){
    var pendEl=document.getElementById('statsPendientes');
    if(pendEl) pendEl.scrollIntoView({block:'start',behavior:'smooth'});
  }
  else if(action==='stats-pending-save'||action==='stats-pending-cortesia'){
    var pb=bookingById(id);
    if(!pb) return;
    var amount2=0;
    if(action==='stats-pending-save'){
      var pendInput=document.getElementById('pend-'+id);
      amount2=parseMoneyInput(pendInput?pendInput.value:'');
      if(amount2==null||isNaN(amount2)){
        toast('Escribe el importe cobrado en euros, sin negativos: por ejemplo 25,50');
        if(pendInput){ pendInput.setAttribute('aria-invalid','true'); pendInput.focus(); pendInput.select(); }
        return;
      }
    }
    setCobro(pb,amount2);
    saveAll(); renderKeepScroll();
    toast('Venta registrada: '+pb.nombre+' · '+fmtMoney(amount2)
      +(amount2===0?' · cortesía':' · '+cobroDiffText(pb)));
  }

  else if(action==='closure-save'){ attemptSaveClosure(); }
  else if(action==='closure-save-anyway'){
    if(state.closurePending) persistClosure(state.closurePending.payload);
  }
  else if(action==='closure-pending-cancel'){
    state.closurePending=null; renderKeepScroll();
    var cs=document.getElementById('closureStart'); if(cs) cs.focus({preventScroll:true});
  }
  else if(action==='closure-edit'){
    var ce=state.closures.filter(function(x){return x.id===id;})[0];
    if(ce){
      state.closureEditingId=ce.id;
      state.closureDraft={start:ce.start,end:ce.end===ce.start?'':ce.end,reason:ce.reason,note:ce.note};
      state.closureError=''; state.closurePending=null; state.closureDeleteId=null;
      renderKeepScroll();
      var cs2=document.getElementById('closureStart');
      if(cs2){ cs2.scrollIntoView({block:'center',behavior:'smooth'}); cs2.focus({preventScroll:true}); }
    }
  }
  else if(action==='closure-edit-cancel'){
    state.closureEditingId=null;
    state.closureDraft={start:'',end:'',reason:'Vacaciones',note:''};
    state.closureError=''; state.closurePending=null;
    renderKeepScroll();
  }
  else if(action==='closure-delete-ask'){ state.closureDeleteId=id; renderKeepScroll(); }
  else if(action==='closure-delete-no'){ state.closureDeleteId=null; renderKeepScroll(); }
  else if(action==='closure-delete-yes'){
    var cd=state.closures.filter(function(x){return x.id===id;})[0];
    state.closures=state.closures.filter(function(x){return x.id!==id;});
    if(state.closureEditingId===id){
      state.closureEditingId=null;
      state.closureDraft={start:'',end:'',reason:'Vacaciones',note:''};
    }
    state.closureDeleteId=null; state.closurePending=null;
    saveAll(); renderKeepScroll();
    toast(cd?'Cierre eliminado: '+closureRangeText(cd)+'. Esos días vuelven a aceptar reservas.':'Cierre eliminado');
  }
  else if(action==='svc-image-url'){
    var urlEl=document.getElementById('svcUrl-'+id);
    var url=urlEl?urlEl.value.trim():'';
    if(!validImageUrl(url)){
      setImageError(id,'Escribe una URL válida que empiece por http:// o https://.');
      return;
    }
    state.imageError=null;
    toast('Comprobando la imagen…');
    preloadImageUrl(url,function(src){
      state.pendingImage={serviceId:id,src:src,source:'imagen enlazada por URL'};
      state.imageError=null;
      renderKeepScroll();
    },function(msg){ setImageError(id,msg); });
  }
  else if(action==='svc-image-save'){
    var pend=state.pendingImage;
    if(pend&&pend.serviceId===id){
      var svc=svcById(id);
      if(saveServiceImage(id,pend.src)){
        state.pendingImage=null; state.imageError=null;
        renderKeepScroll();
        toast('Imagen guardada: ya se ve en la tarjeta de «'+(svc?svc.name:'')+'» en la carta.');
      }
    }
  }
  else if(action==='svc-image-discard'){
    state.pendingImage=null; renderKeepScroll(); toast('Vista previa descartada; la imagen anterior se mantiene.');
  }
  else if(action==='svc-image-remove'){
    var svc2=svcById(id);
    if(svc2&&saveServiceImage(id,'')){
      if(state.pendingImage&&state.pendingImage.serviceId===id) state.pendingImage=null;
      state.imageError=null;
      renderKeepScroll();
      toast('Imagen quitada de «'+svc2.name+'»: la carta vuelve al diseño de su categoría.');
    }
  }
  else if(action==='new-svc-image-url'){
    readNewSvcDraft();
    var nUrl=state.newSvcDraft.url.trim();
    if(!validImageUrl(nUrl)){
      state.newSvcImageError='Escribe una URL válida que empiece por http:// o https://.';
      renderKeepScroll(); return;
    }
    state.newSvcImageError='';
    toast('Comprobando la imagen…');
    preloadImageUrl(nUrl,function(src){
      state.newSvcImage=src; state.newSvcImageError='';
      renderKeepScroll();
      toast('Imagen lista: se enlazará al crear el tratamiento.');
    },function(msg){ state.newSvcImageError=msg; renderKeepScroll(); });
  }
  else if(action==='new-svc-image-remove'){
    readNewSvcDraft();
    state.newSvcImage=''; state.newSvcImageError=''; state.newSvcDraft.url=''; renderKeepScroll();
  }
  else if(action==='gallery-autoplay-toggle'){
    readGalleryDraft();
    state.gallerySettings.autoplay=!state.gallerySettings.autoplay;
    saveAll(); renderKeepScroll();
    toast(state.gallerySettings.autoplay
      ? 'Avance automático del carrusel activado (cada '+state.gallerySettings.interval+' s)'
      : 'Avance automático del carrusel desactivado');
  }
  else if(action==='gallery-new-visible'){
    readGalleryDraft();
    state.newGalleryDraft.visible=!state.newGalleryDraft.visible;
    renderKeepScroll();
  }
  else if(action==='new-gallery-image-url'){
    readGalleryDraft();
    var gUrl=state.newGalleryDraft.url.trim();
    if(!validImageUrl(gUrl)){
      state.newGalleryImageError='Escribe una URL válida que empiece por http:// o https://.';
      renderKeepScroll(); return;
    }
    state.newGalleryImageError='';
    toast('Comprobando la imagen…');
    preloadImageUrl(gUrl,function(src){
      state.newGalleryImage=src; state.newGalleryImageError='';
      renderKeepScroll();
      toast('Foto lista: se publicará al añadir la diapositiva.');
    },function(msg){ state.newGalleryImageError=msg; renderKeepScroll(); });
  }
  else if(action==='new-gallery-image-remove'){
    readGalleryDraft();
    state.newGalleryImage=''; state.newGalleryImageError=''; state.newGalleryDraft.url='';
    renderKeepScroll();
  }
  else if(action==='gallery-add'){
    var gd=readGalleryDraft();
    var gTitle=gd.title.trim();
    if(!gTitle){
      state.newGalleryImageError='Escribe el título del trabajo para añadir la diapositiva.';
      renderKeepScroll();
      var gt=document.getElementById('galNewTitle'); if(gt) gt.focus({preventScroll:true});
      return;
    }
    if(gd.url.trim()&&!state.newGalleryImage){
      state.newGalleryImageError='Has escrito una URL de imagen: pulsa «Enlazar URL» para comprobarla y ver la vista previa antes de añadir la diapositiva.';
      renderKeepScroll(); return;
    }
    var newSlide={
      id:uid('gal').toLowerCase(), title:gTitle, category:gd.category,
      serviceId:gd.serviceId||'', image:state.newGalleryImage||'',
      alt:gd.alt.trim()||gTitle, visible:gd.visible!==false,
      sample:!state.newGalleryImage
    };
    state.gallery.push(newSlide);
    if(!store.set('gallery',state.gallery)){
      state.gallery.pop();
      state.newGalleryImageError='No queda espacio en este navegador para guardar la diapositiva con su foto. Quita la foto o enlázala por URL.';
      renderKeepScroll(); return;
    }
    state.newGalleryImage=''; state.newGalleryImageError='';
    state.newGalleryDraft={title:'',category:'Manicura',serviceId:'',alt:'',url:'',visible:true};
    saveAll(); renderKeepScroll();
    toast('Diapositiva «'+gTitle+'» añadida al carrusel'+(newSlide.visible?' y visible en la web':' (oculta por ahora)'));
  }
  else if(action==='gallery-move'){
    readGalleryDraft();
    var gi=state.gallery.findIndex(function(x){return x.id===id;});
    var gj=gi+(+el.getAttribute('data-dir')||0);
    if(gi!==-1&&gj>=0&&gj<state.gallery.length){
      var moved=state.gallery.splice(gi,1)[0];
      state.gallery.splice(gj,0,moved);
      saveAll(); renderKeepScroll();
      toast('«'+moved.title+'» ahora es la diapositiva '+(gj+1)+' de '+state.gallery.length);
    }
  }
  else if(action==='gallery-toggle-visible'){
    readGalleryDraft();
    var gv=gallerySlideById(id);
    if(gv){
      gv.visible=!gv.visible;
      saveAll(); renderKeepScroll();
      toast(gv.visible
        ? '«'+gv.title+'» visible en el carrusel de la web'
        : '«'+gv.title+'» oculta: ya no se muestra en la web');
    }
  }
  else if(action==='gallery-delete-ask'){ readGalleryDraft(); state.galleryDeleteId=id; renderKeepScroll(); }
  else if(action==='gallery-delete-no'){ state.galleryDeleteId=null; renderKeepScroll(); }
  else if(action==='gallery-delete-yes'){
    var gDel=gallerySlideById(id);
    state.gallery=state.gallery.filter(function(x){return x.id!==id;});
    if(state.galleryPendingImage&&state.galleryPendingImage.slideId===id) state.galleryPendingImage=null;
    state.galleryDeleteId=null;
    saveAll(); renderKeepScroll();
    toast(gDel?'Diapositiva «'+gDel.title+'» eliminada del carrusel':'Diapositiva eliminada');
  }
  else if(action==='gallery-image-url'){
    readGalleryDraft();
    var gUrlEl=document.getElementById('galUrl-'+id);
    var gUrl2=gUrlEl?gUrlEl.value.trim():'';
    if(!validImageUrl(gUrl2)){
      setGalleryImageError(id,'Escribe una URL válida que empiece por http:// o https://.');
      return;
    }
    state.galleryImageError=null;
    toast('Comprobando la imagen…');
    preloadImageUrl(gUrl2,function(src){
      state.galleryPendingImage={slideId:id,src:src,source:'foto enlazada por URL'};
      state.galleryImageError=null;
      renderKeepScroll();
    },function(msg){ setGalleryImageError(id,msg); });
  }
  else if(action==='gallery-image-save'){
    var gPend=state.galleryPendingImage;
    if(gPend&&gPend.slideId===id){
      var gSave=gallerySlideById(id);
      if(saveGallerySlideImage(id,gPend.src)){
        state.galleryPendingImage=null; state.galleryImageError=null;
        renderKeepScroll();
        toast('Foto guardada: ya se ve en «'+(gSave?gSave.title:'')+'» en el carrusel de la web.');
      }
    }
  }
  else if(action==='gallery-image-discard'){
    state.galleryPendingImage=null; renderKeepScroll();
    toast('Vista previa descartada; la imagen anterior se mantiene.');
  }
  else if(action==='gallery-image-remove'){
    readGalleryDraft();
    var gRem=gallerySlideById(id);
    if(gRem&&saveGallerySlideImage(id,'')){
      if(state.galleryPendingImage&&state.galleryPendingImage.slideId===id) state.galleryPendingImage=null;
      state.galleryImageError=null;
      renderKeepScroll();
      toast('Foto quitada de «'+gRem.title+'»: vuelve el panel de muestra editable.');
    }
  }
  else if(action==='sync-reload'){
    state.syncConflict='';
    reloadBootstrap(true).then(function(ok){
      toast(ok?'Datos recargados: revisa el cambio antes de volver a guardar.':'No se pudieron recargar los datos.');
    });
  }
  else if(action==='admin-logout'){
    state.adminTab='resumen'; state.agendaConfirm=null; state.highlightBookingId=null;
    if(isReal()){
      apiFetch('api/auth/logout',{method:'POST',body:{}})
        .then(function(){ return reloadBootstrap(false); })
        .catch(function(){ return reloadBootstrap(false); })
        .then(function(){ go('home'); toast('Sesión de administración cerrada'); });
    }else{
      demoUnlocked=false; refreshUnlocked();
      go('home'); toast('Backoffice de demostración cerrado');
    }
  }
  else if(action==='admin-toggle-service'){
    var s=svcById(id); if(s){ s.active=!s.active; saveAll(); renderKeepScroll(); toast(s.active?'«'+s.name+'» visible en la carta':'«'+s.name+'» pausado'); }
  }
  else if(action==='admin-del-service'){ state.deleteServiceTarget=id; renderKeepScroll(); }
  else if(action==='admin-del-extra'){ state.deleteExtraTarget=id; renderKeepScroll(); }
  else if(action==='admin-del-cancel'){ state.deleteServiceTarget=null; state.deleteExtraTarget=null; renderKeepScroll(); }
  else if(action==='admin-del-service-yes'){
    state.services=state.services.filter(function(x){return x.id!==id;});
    state.deleteServiceTarget=null; saveAll(); renderKeepScroll(); toast('Tratamiento eliminado');
  }
  else if(action==='admin-del-extra-yes'){
    state.extras=state.extras.filter(function(x){return x.id!==id;});
    state.deleteExtraTarget=null; saveAll(); renderKeepScroll(); toast('Complemento eliminado');
  }
  else if(action==='admin-add-service'){
    var nd2=readNewSvcDraft();
    var name=nd2.name.trim();
    var price=parseFloat(nd2.price);
    var dur=parseInt(nd2.dur,10);
    if(!name||!(price>=0)||!(dur>0)){ state.adminMsg='Para añadir un tratamiento hacen falta nombre, precio y duración.'; renderKeepScroll(); return; }
    if(nd2.url.trim()&&!state.newSvcImage){
      state.newSvcImageError='Has escrito una URL de imagen: pulsa «Enlazar URL» para comprobarla y ver la vista previa antes de crear el tratamiento.';
      renderKeepScroll(); return;
    }
    var newSvc={id:uid('svc').toLowerCase(),name:name,
      category:nd2.cat,price:price,desde:false,duration:dur,active:true,
      desc:nd2.desc.trim(),tag:(nd2.tag||'').trim().slice(0,48),image:state.newSvcImage||''};
    state.services.push(newSvc);
    if(!store.set('services',state.services)){
      state.services.pop();
      state.newSvcImageError='No queda espacio en este navegador para guardar el tratamiento con su imagen. Quita la imagen o enlázala por URL.';
      renderKeepScroll(); return;
    }
    state.adminMsg=''; state.newSvcImage=''; state.newSvcImageError='';
    state.newSvcDraft={name:'',cat:'Manicura',price:'',dur:'',desc:'',tag:'',url:''};
    saveAll(); renderKeepScroll();
    toast('Tratamiento añadido a la carta'+(newSvc.image?' con su imagen enlazada':''));
  }
  else if(action==='admin-add-extra'){
    var ename=document.getElementById('newExtraName').value.trim();
    var eprice=parseFloat(document.getElementById('newExtraPrice').value);
    var edur=parseInt(document.getElementById('newExtraDur').value,10);
    if(!ename||!(eprice>=0)||!(edur>0)){ state.adminMsg='Para añadir un complemento hacen falta nombre, precio y duración.'; render(); return; }
    state.extras.push({id:uid('ex').toLowerCase(),name:ename,
      group:document.getElementById('newExtraGroup').value,price:eprice,duration:edur});
    state.adminMsg=''; saveAll(); render(); toast('Complemento añadido');
  }
  else if(action==='admin-day'){
    var day=+el.getAttribute('data-day');
    var di=state.avail.days.indexOf(day);
    if(di===-1) state.avail.days.push(day); else state.avail.days.splice(di,1);
    saveAll(); renderKeepScroll(); toast('Horario actualizado');
  }
  else if(action==='admin-reset'){ state.resetConfirm=true; render(); }
  else if(action==='admin-reset-no'){ state.resetConfirm=false; render(); }
  else if(action==='admin-reset-yes'){
    state.services=normalizeServices(JSON.parse(JSON.stringify(DEFAULT_SERVICES)));
    state.extras=JSON.parse(JSON.stringify(DEFAULT_EXTRAS));
    state.avail=JSON.parse(JSON.stringify(DEFAULT_AVAIL));
    state.closures=[];
    state.bookingPolicy=normalizeBookingPolicy(null);
    state.closureDraft={start:'',end:'',reason:'Vacaciones',note:''};
    state.closureEditingId=null; state.closureError=''; state.closurePending=null; state.closureDeleteId=null;
    state.pendingImage=null; state.imageError=null; state.newSvcImage=''; state.newSvcImageError='';
    state.gallery=normalizeGallery(JSON.parse(JSON.stringify(DEFAULT_GALLERY)));
    state.gallerySettings=normalizeGallerySettings(null);
    state.galleryIndex=0; state.galleryDeleteId=null;
    state.galleryPendingImage=null; state.galleryImageError=null;
    state.newGalleryImage=''; state.newGalleryImageError='';
    state.newGalleryDraft={title:'',category:'Manicura',serviceId:'',alt:'',url:'',visible:true};
    state.resetConfirm=false; state.adminMsg=''; saveAll(); renderKeepScroll(); toast('Datos restablecidos a la tarifa original');
  }
});

/* Edición en línea del backoffice (se aplica al salir del campo) */
document.addEventListener('input',function(ev){
  if(ev.target.id==='userSearch'){
    state.userQuery=ev.target.value;
    var ulist=document.getElementById('userList');
    if(ulist) ulist.innerHTML=userListHtml();
  }
  if(ev.target.id==='agendaSearch'){
    state.agendaQuery=ev.target.value;
    var box=document.getElementById('agendaResults');
    if(box) box.innerHTML=agendaResultsHtml();
  }
});
document.addEventListener('change',function(ev){
  var svcFile=ev.target.getAttribute&&ev.target.getAttribute('data-svc-file');
  if(svcFile){
    var file1=ev.target.files&&ev.target.files[0];
    processImageFile(file1,function(src){
      state.pendingImage={serviceId:svcFile,src:src,source:'imagen subida y comprimida'};
      state.imageError=null;
      renderKeepScroll();
      toast('Vista previa lista: guarda la imagen para publicarla en la carta.');
    },function(msg){ setImageError(svcFile,msg); });
    ev.target.value='';
    return;
  }
  if(ev.target.getAttribute&&ev.target.getAttribute('data-new-svc-file')){
    readNewSvcDraft();
    var file2=ev.target.files&&ev.target.files[0];
    processImageFile(file2,function(src){
      state.newSvcImage=src; state.newSvcImageError=''; state.newSvcDraft.url='';
      renderKeepScroll();
      toast('Imagen lista: se enlazará al crear el tratamiento.');
    },function(msg){ state.newSvcImageError=msg; renderKeepScroll(); });
    ev.target.value='';
    return;
  }
  var galleryFile=ev.target.getAttribute&&ev.target.getAttribute('data-gallery-file');
  if(galleryFile){
    readGalleryDraft();
    var file3=ev.target.files&&ev.target.files[0];
    processImageFile(file3,function(src){
      state.galleryPendingImage={slideId:galleryFile,src:src,source:'foto subida y comprimida'};
      state.galleryImageError=null;
      renderKeepScroll();
      toast('Vista previa lista: guarda la foto para publicarla en el carrusel.');
    },function(msg){ setGalleryImageError(galleryFile,msg); });
    ev.target.value='';
    return;
  }
  if(ev.target.getAttribute&&ev.target.getAttribute('data-new-gallery-file')){
    readGalleryDraft();
    var file4=ev.target.files&&ev.target.files[0];
    processImageFile(file4,function(src){
      state.newGalleryImage=src; state.newGalleryImageError=''; state.newGalleryDraft.url='';
      renderKeepScroll();
      toast('Foto lista: se publicará al añadir la diapositiva.');
    },function(msg){ state.newGalleryImageError=msg; renderKeepScroll(); });
    ev.target.value='';
    return;
  }
  if(ev.target.id==='notifEstado'){
    state.notifEstado=ev.target.value; renderKeepScroll(); return;
  }
  if(ev.target.id==='remEstado'){
    state.remEstado=ev.target.value; renderKeepScroll(); return;
  }
  if(ev.target.id==='remCanal'){
    state.remCanal=ev.target.value; renderKeepScroll(); return;
  }
  if(ev.target.id==='pfChannel'){
    var cu=currentUser();
    if(cu){
      cu.prefs=normalizePrefs(cu.prefs,cu.consent);
      cu.prefs.channel=ev.target.value;
      syncUserReminders(cu);
      saveAll();
      state.profileMsg='Canal de recordatorios guardado y aplicado a tus próximas citas.';
      state.profileError='';
      renderKeepScroll();
    }
    return;
  }
  if(ev.target.id==='agendaStatus'){
    state.agendaStatus=ev.target.value;
    var box2=document.getElementById('agendaResults');
    if(box2) box2.innerHTML=agendaResultsHtml();
    return;
  }
  if(ev.target.id==='agendaDateInput'&&ev.target.value){
    state.agendaDate=ev.target.value;
    state.agendaConfirm=null;
    renderKeepScroll();
    return;
  }
  var admField=ev.target.closest?ev.target.closest('[data-adm-field]'):null;
  if(admField&&adm){
    var field=admField.getAttribute('data-adm-field');
    adm[field]=admField.value;
    if(field==='cobrado') adm.cobroTouched=true;
    if(field==='nombre'){
      var knownUser=userByEmail(adm.email)||state.users.filter(function(u){
        return u.nombre.toLowerCase()===adm.nombre.trim().toLowerCase();
      })[0];
      var match=knownUser||state.bookings.filter(function(b){
        return b.nombre&&b.nombre.toLowerCase()===adm.nombre.trim().toLowerCase()&&b.telefono;
      })[0];
      if(match){
        adm.telefono=match.telefono||adm.telefono;
        adm.email=match.email||adm.email;
        var phoneEl=document.getElementById('admPhone');
        if(phoneEl) phoneEl.value=fmtPhone(adm.telefono);
        var emailEl=document.getElementById('admEmail');
        if(emailEl) emailEl.value=adm.email;
      }
    }
    if(field==='serviceId'||field==='date'||field==='time'||field==='status') updateAdmInPlace();
    return;
  }
  var el=ev.target.closest('[data-admin]');
  if(!el) return;
  var kind=el.getAttribute('data-admin'), id=el.getAttribute('data-id'), v=el.value;
  if(kind==='service-name'){ var s=svcById(id); if(s&&v.trim()) s.name=v.trim(); }
  else if(kind==='service-category'){ var sc=svcById(id); if(sc&&CATEGORIES.indexOf(v)!==-1) sc.category=v; }
  else if(kind==='service-price'){ var s2=svcById(id); var p=parseFloat(v); if(s2&&p>=0) s2.price=p; }
  else if(kind==='service-duration'){ var s3=svcById(id); var d=parseInt(v,10); if(s3&&d>0) s3.duration=d; }
  else if(kind==='service-tag'){ var st=svcById(id); if(st) st.tag=v.trim().slice(0,48); }
  else if(kind==='booking-policy-hours'){
    var ph=Math.round(parseFloat(v));
    if(isFinite(ph)) state.bookingPolicy.minNoticeHours=Math.min(720,Math.max(0,ph));
  }
  else if(kind==='booking-policy-text'){
    state.bookingPolicy.text=v.trim().slice(0,1000)||DEFAULT_BOOKING_POLICY.text;
  }
  else if(kind==='extra-name'){ var e=extraById(id); if(e&&v.trim()) e.name=v.trim(); }
  else if(kind==='extra-price'){ var e2=extraById(id); var p2=parseFloat(v); if(e2&&p2>=0) e2.price=p2; }
  else if(kind==='extra-duration'){ var e3=extraById(id); var d2=parseInt(v,10); if(e3&&d2>0) e3.duration=d2; }
  else if(kind==='gallery-settings-title'){ readGalleryDraft(); if(v.trim()) state.gallerySettings.title=v.trim(); }
  else if(kind==='gallery-settings-interval'){ readGalleryDraft(); if([3,5,7,10].indexOf(+v)!==-1) state.gallerySettings.interval=+v; }
  else if(kind==='gallery-slide-title'){ readGalleryDraft(); var gt2=gallerySlideById(id); if(gt2&&v.trim()) gt2.title=v.trim(); }
  else if(kind==='gallery-slide-category'){ readGalleryDraft(); var gc=gallerySlideById(id); if(gc&&CATEGORIES.indexOf(v)!==-1) gc.category=v; }
  else if(kind==='gallery-slide-service'){ readGalleryDraft(); var gs=gallerySlideById(id); if(gs) gs.serviceId=v||''; }
  else if(kind==='gallery-slide-alt'){ readGalleryDraft(); var ga=gallerySlideById(id); if(ga) ga.alt=v.trim()||ga.title; }
  else if(kind==='avail-open'){ if(v) state.avail.open=v; }
  else if(kind==='avail-close'){ if(v) state.avail.close=v; }
  else if(kind==='avail-slot'){ state.avail.slot=+v; }
  saveAll(); renderKeepScroll(); toast('Cambio guardado y publicado');
});

document.addEventListener('submit',function(ev){
  if(ev.target.id==='authForm'){
    ev.preventDefault();
    submitAuth();
  }
});

document.addEventListener('keydown',function(ev){
  if(ev.key==='Enter'&&ev.target&&ev.target.id==='cobroInput'){ ev.preventDefault(); saveCobro(false); return; }
  if(ev.key==='Enter'&&ev.target&&/^pend-/.test(ev.target.id||'')){
    ev.preventDefault();
    var pendBtn=document.querySelector('[data-action="stats-pending-save"][data-id="'+ev.target.id.slice(5)+'"]');
    if(pendBtn) pendBtn.click();
    return;
  }
  if(ev.key==='Escape'&&(bk||resched||adm||auth||remNotice||remPreview||late||cobro||installSheet)) closeModal();
  else if(ev.key==='Escape'&&installInvite) dismissInstallInvite();
  var galRoot=ev.target.closest?ev.target.closest('#galleryCarousel'):null;
  if(galRoot&&['ArrowLeft','ArrowRight','Home','End'].indexOf(ev.key)!==-1
      &&!/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName||'')){
    ev.preventDefault();
    if(ev.key==='ArrowRight') goGallerySlide(state.galleryIndex+1);
    else if(ev.key==='ArrowLeft') goGallerySlide(state.galleryIndex-1);
    else if(ev.key==='Home') goGallerySlide(0);
    else goGallerySlide(visibleGallerySlides().length-1);
    return;
  }
  var tab=ev.target.closest?ev.target.closest('[role="tab"]'):null;
  if(tab&&['ArrowLeft','ArrowRight','Home','End'].indexOf(ev.key)!==-1){
    ev.preventDefault();
    var tabs=Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    var i=tabs.indexOf(tab), next=i;
    if(ev.key==='ArrowRight') next=(i+1)%tabs.length;
    else if(ev.key==='ArrowLeft') next=(i-1+tabs.length)%tabs.length;
    else if(ev.key==='Home') next=0;
    else if(ev.key==='End') next=tabs.length-1;
    if(document.getElementById('closureStart')) readClosureDraft();
    readNewSvcDraft();
    readGalleryDraft();
    state.adminTab=tabs[next].getAttribute('data-tab');
    state.agendaConfirm=null;
    state.highlightBookingId=null;
    renderKeepScroll();
    var nt=document.getElementById('tab-'+state.adminTab);
    if(nt) nt.focus({preventScroll:true});
  }
});

/* Reordenar diapositivas arrastrando desde el asa del panel (además de
   los botones Subir/Bajar, que quedan como vía accesible principal) */
var galleryDragId=null;
document.addEventListener('dragstart',function(ev){
  var handle=ev.target.closest?ev.target.closest('[data-gallery-drag]'):null;
  if(!handle) return;
  galleryDragId=handle.getAttribute('data-gallery-drag');
  if(ev.dataTransfer){
    ev.dataTransfer.effectAllowed='move';
    try{ ev.dataTransfer.setData('text/plain',galleryDragId); }catch(e){}
  }
});
document.addEventListener('dragover',function(ev){
  if(!galleryDragId) return;
  var row=ev.target.closest?ev.target.closest('[data-gallery-row]'):null;
  if(!row) return;
  ev.preventDefault();
  if(ev.dataTransfer) ev.dataTransfer.dropEffect='move';
  Array.prototype.forEach.call(document.querySelectorAll('.gal-admin-item.drag-over'),function(el){
    if(el!==row) el.classList.remove('drag-over');
  });
  row.classList.add('drag-over');
});
document.addEventListener('drop',function(ev){
  if(!galleryDragId) return;
  var row=ev.target.closest?ev.target.closest('[data-gallery-row]'):null;
  var fromId=galleryDragId;
  galleryDragId=null;
  if(!row) return;
  ev.preventDefault();
  var toId=row.getAttribute('data-gallery-row');
  if(fromId===toId) return;
  readGalleryDraft();
  var from=state.gallery.findIndex(function(x){return x.id===fromId;});
  var to=state.gallery.findIndex(function(x){return x.id===toId;});
  if(from===-1||to===-1) return;
  var movedSlide=state.gallery.splice(from,1)[0];
  state.gallery.splice(to,0,movedSlide);
  saveAll(); renderKeepScroll();
  toast('«'+movedSlide.title+'» ahora es la diapositiva '+(to+1)+' de '+state.gallery.length);
});
document.addEventListener('dragend',function(){
  galleryDragId=null;
  Array.prototype.forEach.call(document.querySelectorAll('.gal-admin-item.drag-over'),function(el){
    el.classList.remove('drag-over');
  });
});

/* ---------- Arranque: primero el modo, después la interfaz ---------- */
function finishBoot(){
  refreshUnlocked();
  if(NL_MODE==='demo'){
    var user=currentUser();
    if(user) linkBookingsToUser(user);
    ensureReminders();
    refreshReminderStates();
    reconcileNotifications();
    saveAll();
  }
  /* Accesos directos de la app instalada (manifest): Mis citas y
     Reservar abren directamente su vista al tocar el icono. */
  var params=null;
  try{ params=new URLSearchParams(window.location.search); }catch(e){}
  var initialVista=params?params.get('vista')||'':'';
  if(initialVista==='citas'||initialVista==='cuenta') state.view='citas';
  render();
  var resetToken=params?params.get('reset'):'';
  if(resetToken&&isReal()){
    openAuth('reset',null,'');
    if(auth) auth.resetToken=resetToken;
  }else if(resetToken){
    openAuth('recuperar',null,
      'Estás en la versión de demostración: aquí no se puede restablecer la contraseña.');
  }else if(initialVista==='reservar'){
    openBooking();
  }
  checkDueReminders();
  setInterval(checkDueReminders,30000);
}
fetchBootstrap().then(function(data){
  if(data){
    NL_MODE='real';
    purgeSensitiveLocal();
    applyBootstrap(data);
  }else{
    NL_MODE='demo';
  }
}).catch(function(){
  NL_MODE='demo';
}).then(finishBoot);

/* Reflejo inmediato entre pestañas de la demo: si la clienta avisa en una
   pestaña y el backoffice está abierto en otra, la notificación y su
   distintivo aparecen sin recargar. En modo real no hay datos en
   localStorage: al volver a la pestaña se recarga el bootstrap. */
function refreshSharedState(){
  var storedBookings=normalizeBookings(store.get('bookings',null));
  var storedNotifs=normalizeNotifications(store.get('notifications',[]));
  var changed=false;
  if(Array.isArray(storedBookings)
      &&JSON.stringify(storedBookings)!==JSON.stringify(state.bookings)){
    state.bookings=storedBookings; changed=true;
  }
  if(JSON.stringify(storedNotifs)!==JSON.stringify(state.notifications)){
    state.notifications=storedNotifs; changed=true;
  }
  var storedGallery=normalizeGallery(store.get('gallery',null));
  var storedGallerySettings=normalizeGallerySettings(store.get('gallerySettings',null));
  var storedPolicy=normalizeBookingPolicy(store.get('bookingPolicy',null));
  if(JSON.stringify(storedPolicy)!==JSON.stringify(state.bookingPolicy)){
    state.bookingPolicy=storedPolicy; changed=true;
  }
  var storedServices=normalizeServices(store.get('services',null));
  if(JSON.stringify(storedServices)!==JSON.stringify(state.services)){
    state.services=storedServices; changed=true;
  }
  if(JSON.stringify(storedGallery)!==JSON.stringify(state.gallery)){
    state.gallery=storedGallery; changed=true;
  }
  if(JSON.stringify(storedGallerySettings)!==JSON.stringify(state.gallerySettings)){
    state.gallerySettings=storedGallerySettings; changed=true;
  }
  if(!changed) return;
  reconcileNotifications();
  var modalOpen=!!document.querySelector('#modalRoot .modal');
  var ae=document.activeElement;
  var typing=ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName||'');
  if(modalOpen||typing){ renderNav(); return; }
  renderKeepScroll();
}
window.addEventListener('storage',function(ev){
  if(NL_MODE!=='demo') return;
  if(ev.key==='nl_notifications'||ev.key==='nl_bookings'
      ||ev.key==='nl_gallery'||ev.key==='nl_gallerySettings'
      ||ev.key==='nl_bookingPolicy'||ev.key==='nl_services') refreshSharedState();
  /* Descartada o mostrada en otra pestaña: aquí tampoco se insiste */
  if((ev.key==='nl_installOfferDismissedAt'||ev.key==='nl_installOfferShownAt')
      &&installInvite&&installInvite.phase==='ask') hideInstallInvite();
});
document.addEventListener('visibilitychange',function(){
  if(document.hidden||!NL_MODE) return;
  if(NL_MODE==='demo'){ refreshSharedState(); return; }
  if(syncInFlight||syncDirty) return;
  if(document.querySelector('#modalRoot .modal')||typingInField()) return;
  reloadBootstrap(true);
});
/* Si la pestaña se cierra con un hueco retenido, se libera al momento;
   si no llega, la retención caduca sola en el servidor. */
window.addEventListener('beforeunload',function(){
  var token=(bk&&!bk.done&&bk.holdToken)
    ||(auth&&auth.pending&&auth.pending.booking&&auth.pending.booking.holdToken);
  if(token&&isReal()&&navigator.sendBeacon){
    try{
      navigator.sendBeacon('api/holds/release',
        new Blob([JSON.stringify({holdToken:token})],{type:'application/json'}));
    }catch(e){}
  }
});
