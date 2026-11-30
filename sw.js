// Service worker de Shadows Map / Mamita Shine.
// - « sm-app » : les fichiers de l'app (page, Leaflet, icônes), pour qu'elle s'ouvre sans réseau.
//   C'est la seule réserve que vide le bouton « ⚠ Mise à jour ».
// - « sm-tiles » : les tuiles des zones téléchargées (fond, itinéraires, relief). Jamais vidée par la
//   mise à jour : seule la suppression d'une zone dans « Cartes téléchargées » en retire des tuiles.
const APP = "sm-app";
const TILES = "sm-tiles";
const LEAFLET = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const CDN = /^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(APP)
    .then(c => c.addAll(["./", `${LEAFLET}leaflet.min.css`, `${LEAFLET}leaflet.min.js`]))
    .catch(() => {})
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) { e.respondWith(appFile(req, url)); return; }
  e.respondWith(remote(req, url));
});

// Fichiers de l'app : réseau d'abord (pour avoir la dernière version), réserve si hors ligne
async function appFile(req, url) {
  const cache = await caches.open(APP);
  const key = req.mode === "navigate" ? "./" : req.url;
  try {
    const r = await fetch(req);
    if (r.ok && !url.searchParams.has("check")) cache.put(key, r.clone());
    return r;
  } catch (err) {
    const hit = await cache.match(key) || await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    throw err;
  }
}

// Ailleurs : une tuile téléchargée est servie depuis la réserve, même en ligne ; Leaflet et les
// polices sont gardés au passage ; le reste (recherche de lieux…) va au réseau
async function remote(req, url) {
  const tile = await (await caches.open(TILES)).match(req.url, { ignoreVary: true });
  if (tile) return tile;
  if (!CDN.test(url.hostname)) return fetch(req);
  const cache = await caches.open(APP);
  const hit = await cache.match(req.url, { ignoreVary: true });
  if (hit) return hit;
  const r = await fetch(req);
  cache.put(req.url, r.clone()).catch(() => {});
  return r;
}
