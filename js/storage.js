// Bütün tercihler ve ilerleme yalnızca bu cihazda, tek bir kayıtta durur.
const ANAHTAR = 'amin:v1';
const VARSAYILAN = {
  profiller: [], etkin: null, yer: null,
  tema: 'sistem', yazi: 'normal',
  arapca: true, anlam: true, dil: 'ar', hiz: 1, tekrar: false, bildirim: false,
};
export const PROFILLER = { kiz: 'Kız Çocuk', erkekcocuk: 'Erkek Çocuk', kadin: 'Kadın', erkek: 'Erkek' };

const nesne = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const sayi = v => typeof v === 'number' && Number.isFinite(v);

// Bozuk veya eski kayıt uygulamayı açılmaz hâle getirmesin: her alan tek tek denetlenir.
export function temizle(ham) {
  const h = nesne(ham) ? ham : {};
  const s = { ...VARSAYILAN };
  const idler = new Set();
  s.profiller = (Array.isArray(h.profiller) ? h.profiller : [])
    .filter(p => nesne(p) && Object.hasOwn(PROFILLER, p.tip) && typeof p.id === 'string' && !idler.has(p.id) && idler.add(p.id))
    .map(p => ({
      id: p.id, tip: p.tip, ad: typeof p.ad === 'string' ? p.ad.slice(0, 24) : '',
      kilinan: gunluk(p.kilinan, v => Array.isArray(v) ? v.filter(x => typeof x === 'string') : null),
      zikir: gunluk(p.zikir, v => sayi(v) ? v : null),
    }));
  s.etkin = s.profiller.some(p => p.id === h.etkin) ? h.etkin : s.profiller[0]?.id ?? null;
  if (nesne(h.yer) && typeof h.yer.ad === 'string' && sayi(h.yer.lat) && sayi(h.yer.lon) && Math.abs(h.yer.lat) <= 90 && Math.abs(h.yer.lon) <= 180)
    s.yer = { ad: h.yer.ad, il: typeof h.yer.il === 'string' ? h.yer.il : '', lat: h.yer.lat, lon: h.yer.lon, tr: h.yer.tr !== false };
  if (['sistem', 'acik', 'koyu'].includes(h.tema)) s.tema = h.tema;
  if (['normal', 'buyuk', 'cokbuyuk'].includes(h.yazi)) s.yazi = h.yazi;
  if ([0.75, 1, 1.25].includes(h.hiz)) s.hiz = h.hiz;
  if (['ar', 'tr'].includes(h.dil)) s.dil = h.dil;
  for (const k of ['arapca', 'anlam', 'bildirim', 'tekrar']) if (typeof h[k] === 'boolean') s[k] = h[k];
  return s;
}
function gunluk(o, f) {
  const c = {};
  if (nesne(o)) for (const k of Object.keys(o).filter(k => /^\d{4}-\d\d-\d\d$/.test(k)).sort().slice(-400)) {
    const v = f(o[k]); if (v !== null) c[k] = v;
  }
  return c;
}
function oku() { try { return JSON.parse(localStorage.getItem(ANAHTAR)); } catch { return null; } }

export const durum = temizle(oku());
let uyarildi = false;
export function kaydet(degisen = {}) {
  Object.assign(durum, degisen);
  try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)); }
  catch { if (!uyarildi) { uyarildi = true; dispatchEvent(new CustomEvent('kayit-yok')); } }
}
export function sifirla() { try { localStorage.removeItem(ANAHTAR); } catch { /* kayıt kapalı */ } Object.assign(durum, temizle(null)); }
// Aynı uygulama iki sekmede açıksa kayıtlar birbirini ezmesin.
addEventListener('storage', e => { if (e.key === ANAHTAR || e.key === null) { Object.assign(durum, temizle(oku())); dispatchEvent(new CustomEvent('durum-degisti')); } });

export const profil = () => durum.profiller.find(p => p.id === durum.etkin) || null;
export const cocukMu = (p = profil()) => p?.tip === 'kiz' || p?.tip === 'erkekcocuk';
export const kadinMi = (p = profil()) => p?.tip === 'kiz' || p?.tip === 'kadin';
export const profilAdi = p => p.ad || PROFILLER[p.tip];
export function profilEkle(tip, ad = '') {
  const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), tip, ad: ad.trim().slice(0, 24), kilinan: {}, zikir: {} };
  kaydet({ profiller: [...durum.profiller, p], etkin: p.id });
}
