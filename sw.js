// Cache offline do app Descarte Tubarão. Troque a versão a cada publicação.
const VERSAO = 'descarte-v23';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png', './icons/logo-ambientall.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Scripts de outros domínios (contador de acessos) não passam pelo cache.
// Mostra o que está guardado na hora (funciona offline) e atualiza o cache em segundo plano.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const chave = req.mode === 'navigate' ? './index.html' : req;
  e.respondWith(caches.open(VERSAO).then(async c => {
    const salvo = await c.match(chave, {ignoreSearch: true});
    const rede = fetch(req.mode === 'navigate' ? req.url : req, {cache: 'no-cache'}).then(r => { if (r && r.ok) c.put(chave, r.clone()); return r; }).catch(() => salvo);
    if (salvo) { e.waitUntil(rede); return salvo; }
    return rede;
  }));
});
