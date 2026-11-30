// Service worker de Shadows Map / Mamita Shine.
// - « sm-app » : les fichiers de l'app (page, Leaflet, icônes), pour qu'elle s'ouvre sans réseau.
//   C'est la seule réserve que vide le bouton « ⚠ Mise à jour ».
// - « sm-tiles » : les tuiles des zones téléchargées (fond, itinéraires, relief). Jamais vidée par la
//   mise à jour : seule la suppression d'une zone dans « Cartes téléchargées » en retire des tuiles.
const APP = "sm-app";
const TILES = "sm-tiles";
const LEAFLET = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/";
const CDN = /^(cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
// OpenFreeMap met la date de version dans l'adresse de ses tuiles ; elles sont rangées sans cette date
const tileKey = url => url.replace(/(tiles\.openfreemap\.org\/planet\/)[^/]+\/(?=\d+\/\d+\/\d+\.pbf)/, "$1_/");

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

// ---------- Relief de remplacement ----------
// Tuile Terrarium (altitude codée en couleur : (R × 256 + V + B / 256) − 32768 m) refaite à partir de
// l'ancêtre le plus proche en réserve (jusqu'à 4 niveaux plus haut). L'interpolation se fait sur les
// altitudes décodées, pas sur les couleurs, sinon le codage serait faussé.
const DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/";
const DEM_RE = /^https:\/\/s3\.amazonaws\.com\/elevation-tiles-prod\/terrarium\/(\d+)\/(\d+)\/(\d+)\.png$/;
async function demFromParent(z, x, y) {
  const tiles = await caches.open(TILES);
  for (let k = 1; k <= 4 && z - k >= 0; k++) {
    const px = x >> k, py = y >> k, hit = await tiles.match(`${DEM}${z - k}/${px}/${py}.png`, { ignoreVary: true });
    if (!hit) continue;
    const blob = await hit.blob();
    if (!blob.size) continue;
    const src = new OffscreenCanvas(256, 256).getContext("2d", { willReadFrequently: true });
    src.drawImage(await createImageBitmap(blob), 0, 0);
    const s = src.getImageData(0, 0, 256, 256).data;
    const H = new Float32Array(256 * 256);
    for (let i = 0, p = 0; i < H.length; i++, p += 4) H[i] = s[p] * 256 + s[p + 1] + s[p + 2] / 256 - 32768;
    const size = 256 >> k, ox = (x - (px << k)) * size, oy = (y - (py << k)) * size;
    const out = new ImageData(256, 256), d = out.data;
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const fx = Math.min(255, Math.max(0, ox + (i + 0.5) * size / 256 - 0.5)), fy = Math.min(255, Math.max(0, oy + (j + 0.5) * size / 256 - 0.5));
      const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(255, x0 + 1), y1 = Math.min(255, y0 + 1), ax = fx - x0, ay = fy - y0;
      const h = (H[y0 * 256 + x0] * (1 - ax) + H[y0 * 256 + x1] * ax) * (1 - ay) + (H[y1 * 256 + x0] * (1 - ax) + H[y1 * 256 + x1] * ax) * ay;
      const v = Math.max(0, h + 32768), q = (j * 256 + i) * 4;
      d[q] = Math.floor(v / 256); d[q + 1] = Math.floor(v) % 256; d[q + 2] = Math.floor((v % 1) * 256); d[q + 3] = 255;
    }
    const c = new OffscreenCanvas(256, 256);
    c.getContext("2d").putImageData(out, 0, 0);
    return new Response(await c.convertToBlob({ type: "image/png" }), { headers: { "Content-Type": "image/png", "Access-Control-Allow-Origin": "*" } });
  }
  return null;
}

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
  const tile = await (await caches.open(TILES)).match(tileKey(req.url), { ignoreVary: true });
  if (tile) return tile;
  if (!CDN.test(url.hostname)) {
    const dem = DEM_RE.exec(req.url);
    if (!dem) return fetch(req);
    // relief : si la tuile manque (hors ligne, ou zone téléchargée en relief léger), on la refait
    // à partir d'une tuile moins détaillée gardée dans la réserve
    let net = null;
    try { net = await fetch(req); if (net.ok) return net; } catch { /* hors ligne */ }
    const made = await demFromParent(+dem[1], +dem[2], +dem[3]);
    if (made) return made;
    return net || Response.error();
  }
  const cache = await caches.open(APP);
  const hit = await cache.match(req.url, { ignoreVary: true });
  if (hit) return hit;
  const r = await fetch(req);
  cache.put(req.url, r.clone()).catch(() => {});
  return r;
}
