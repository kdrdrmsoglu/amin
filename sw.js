// Dosyalardan biri değişince SURUM artırılmalıdır; yoksa eski kopya açılır.
const SURUM = 'amin-1.4.0';
const SESLER = 'amin-ses-2'; // sesler büyük olduğu için ayrı saklanır; ses dosyaları değişirse bu ad artırılır
const KISILER = ['kiz', 'erkekcocuk', 'kadin', 'erkek'];
const CIZIMLER = ['niyet', 'tekbir', 'kiyam', 'ruku', 'secde', 'oturus', 'selam-sag', 'selam-sol', 'ayakta-sag', 'ayakta-sol', 'a-niyet', 'a-sag-el', 'a-sol-el', 'a-agiz', 'a-burun', 'a-yuz', 'a-sag-kol', 'a-sol-kol', 'a-bas', 'a-kulak', 'a-boyun', 'a-sag-ayak', 'a-sol-ayak', 'profil', 'yuz'];
const DOSYALAR = [
  './', 'index.html', 'manifest.json',
  'css/theme.css', 'css/layout.css', 'css/components.css',
  'js/boot.js', 'js/app.js', 'js/storage.js', 'js/prayers.js', 'js/audio.js', 'js/player.js', 'js/illustrations.js', 'js/ui.js', 'js/vendor/adhan.esm.min.js', 'js/vendor/sapma.esm.min.js', 'js/compass.js',
  'js/views/onboarding.js', 'js/views/home.js', 'js/views/location.js', 'js/views/abdest.js', 'js/views/namaz.js', 'js/views/sure.js', 'js/views/tools.js', 'js/views/settings.js',
  'data/abdest.json', 'data/namaz.json', 'data/namaz-diger.json', 'data/sure-dua.json', 'data/esma.json', 'data/ayetler.json', 'data/dersler.json', 'data/dini-gunler.json', 'data/iller.json', 'data/ses.json',
  'assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2', 'assets/fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2', 'assets/fonts/amiri-arabic-400-normal.woff2',
  'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/maskable-512.png', 'assets/icons/apple-touch-icon.png',
  'assets/illustrations/sus.webp', ...KISILER.flatMap(k => CIZIMLER.map(c => `assets/illustrations/${k}-${c}.webp`)),
];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR.map(d => new Request(d, { cache: 'reload' }))))));
// Aynı adresteki diğer uygulamaların önbelleğine dokunulmaz: yalnızca "amin-" ile başlayanlar silinir.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('amin-') && x !== SURUM && x !== SESLER).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'gec') self.skipWaiting();
  if (Array.isArray(e.data?.sakla)) e.waitUntil(sakla(e.data.sakla.filter(y => typeof y === 'string' && y.startsWith('assets/audio/'))));
});
async function sakla(yollar) {
  const c = await caches.open(SESLER);
  for (const y of yollar) {
    if (await c.match(y)) continue;
    try { const r = await fetch(y); if (r.status === 200) await c.put(y, r); } catch { return; } // bağlantı koptu: sonraki açılışta sürer
  }
}
// iPhone sesleri parça parça ister (Range); saklanan dosyadan istenen parça 206 yanıtıyla verilir.
async function sesVer(istek) {
  const c = await caches.open(SESLER), yol = new URL(istek.url).pathname;
  let r = await c.match(yol);
  if (!r) {
    r = await fetch(yol);
    if (r.status !== 200) return r;
    await c.put(yol, r.clone()).catch(() => {}); // yer kalmadıysa ses yine çalar
  }
  const m = /^bytes=(\d*)-(\d*)$/.exec(istek.headers.get('range') ?? '');
  if (!m || (!m[1] && !m[2])) return r;
  const veri = await r.arrayBuffer(), n = veri.byteLength;
  const bas = m[1] ? +m[1] : Math.max(0, n - +m[2]), son = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (bas >= n || bas > son) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(veri.slice(bas, son + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': String(son - bas + 1), 'Content-Range': `bytes ${bas}-${son}/${n}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/assets/audio/')) { e.respondWith(sesVer(e.request)); return; }
  e.respondWith((async () => {
    const c = await caches.open(SURUM);
    const bulunan = await c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true });
    return bulunan ?? fetch(e.request);
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l[0] ? l[0].focus() : self.clients.openWindow('./')));
});
