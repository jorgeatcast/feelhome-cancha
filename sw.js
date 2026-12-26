/* App de Turnos · Feel Home Cancha
   Solo atiende la página de turnos y los archivos de la app; el resto del sitio y Supabase pasan directo. */
const CACHE = "fh-turnos-v3";
const APP = ["turnos.html", "balon.png", "logo-blanco.png", "turnos.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"];
const BASE = new URL("./", self.location).href;
const esDeLaApp = url => url.startsWith(BASE) && APP.includes(url.slice(BASE.length).split(/[?#]/)[0]);

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || !esDeLaApp(r.url)) return;
  const clave = r.url.split(/[?#]/)[0];
  if (clave.endsWith("turnos.html")) {
    /* la página siempre se baja nueva; sin internet se abre la última guardada */
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
      return res;
    }).catch(() => caches.match(clave)));
  } else {
    e.respondWith(caches.match(clave).then(g => g || fetch(r)));
  }
});
