import { logo } from './illustrations.js';
import { koyuMu, temaDegistir } from './app.js';

// Küçük arayüz yardımcıları. Metinler her zaman textContent ile yazılır, HTML olarak yorumlanmaz.
export function el(ad, oz = {}, ...cocuk) {
  const n = document.createElement(ad);
  for (const [k, v] of Object.entries(oz)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'svg') n.innerHTML = v; // yalnızca uygulamanın kendi çizimleri
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...cocuk.flat(9).filter(c => c !== null && c !== undefined && c !== false && c !== ''));
  return n;
}
const P = {
  ev: '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>', damla: '<path d="M12 3c4 5 6.5 8 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 11 8 8 12 3z"/>',
  kubbe: '<path d="M12 2.5v3M5 20v-7c0-4 4-5 7-7.5 3 2.5 7 3.5 7 7.5v7M3 20h18M10 20v-4a2 2 0 0 1 4 0v4"/>', kitap: '<path d="M12 6.5C10 5 6.5 4.5 3 5v13.5c3.5-.5 7 0 9 1.5 2-1.5 5.5-2 9-1.5V5c-3.5-.5-7 0-9 1.5zM12 6.5V20"/>',
  canta: '<path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16M12 11.5v3"/>', gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  ay: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>', ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  yer: '<path d="M12 21c4.5-5 7-8 7-11.5a7 7 0 0 0-14 0C5 13 7.5 16 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', geri: '<path d="M15 5l-7 7 7 7"/>', ileri: '<path d="M9 5l7 7-7 7"/>', kapat: '<path d="M6 6l12 12M18 6L6 18"/>',
  ses: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>', dur: '<path d="M8 5.5v13M16 5.5v13"/>', tik: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', paylas: '<path d="M12 15V4M8 7.5 12 3.5l4 4M5 12v8h14v-8"/>',
  takvim: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', pusula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', tesbih: '<circle cx="12" cy="10" r="6.5" stroke-dasharray="2.2 1.9"/><path d="M12 16.5V21"/>',
  oynat: '<path d="M8 5.2v13.600L19 12z" fill="currentColor"/>', durakla: '<path d="M8.5 6v12M15.5 6v12" stroke-width="3.6"/>', onceki: '<path d="M18 6v12l-9-6z" fill="currentColor"/><path d="M6 6v12"/>', sonraki: '<path d="M6 6v12l9-6z" fill="currentColor"/><path d="M18 6v12"/>',
  zil: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.5 1.500h-15zM10 20.500h4"/>', tekrar: '<path d="M5 11V9.500A2.5 2.5 0 0 1 7.5 7H18l-3-3M19 13v1.500a2.5 2.5 0 0 1-2.5 2.500H6l3 3"/>', yildiz: '<path d="M12 3.500l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.900L3.5 9.700l5.9-.8z"/>', kisi: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.6-4.2 3.6-6.5 7.5-6.500s6.9 2.3 7.5 6.5"/>',
  filiz: '<path d="M12 20v-8M12 13c0-4-3-6.5-8-6.500C4 10.5 7 13 12 13zM12 11c0-4 3-6.5 8-6.5 0 4.5-3 6.5-8 6.500z"/>', dua: '<path d="M11 20.500V6.500a1.5 1.5 0 0 0-3 0V12l-3 4v4.500M13 20.500V6.500a1.5 1.5 0 0 1 3 0V12l3 4v4.5"/>', sola: '<path d="M19 12H5M11 6l-6 6 6 6"/>', saga: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arti: '<path d="M12 5v14M5 12h14"/>', cop: '<path d="M5 7h14M10 4h4M7 7l1 13h8l1-13"/>', uyari: '<path d="M12 4 2.8 20h18.4zM12 10v4.5M12 17.2v.3"/>', sifirla: '<path d="M5 12a7 7 0 1 1 2 5M5 7.5V12h4.5"/>', saat: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
};
export const ikon = (a, b = 24) => { const s = document.createElement('span'); s.innerHTML = `<svg viewBox="0 0 24 24" width="${b}" height="${b}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[a]}</svg>`; return s.firstChild; };
export const git = yol => { location.hash = '#/' + yol; };
export const dugme = (yazi, onclick, cls = 'btn btn-yan', ik, x = {}) => el('button', { type: 'button', class: cls, onclick, ...x }, ik && ikon(ik), yazi);
export const ikonDugme = (ad, ik, onclick, x = {}) => el('button', { type: 'button', class: 'icon-btn', 'aria-label': ad, title: ad, onclick, ...x }, ikon(ik));
export const bag = (yol, cls, ...c) => el('a', { href: '#/' + yol, class: cls }, ...c);
export const uyari = (...c) => el('div', { class: 'uyari' }, ikon('uyari', 22), el('div', { class: 'grow' }, ...c));
export const parca = (etiket, secenek, secili, sec) => el('div', { class: 'parca', role: 'group', 'aria-label': etiket }, secenek.map(([id, ad]) => el('button', { type: 'button', 'aria-pressed': String(id === secili), onclick: e => { for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); sec(id); } }, ad)));
export const anahtar = (ad, acik, sec) => el('button', { type: 'button', class: 'anahtar', role: 'switch', 'aria-checked': String(acik), onclick: async e => { const b = e.currentTarget, yeni = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(yeni)); if (await sec(yeni) === false) b.setAttribute('aria-checked', String(!yeni)); } }, ad, el('i'));

export const temaDugmesi = () => ikonDugme(koyuMu() ? 'Açık temaya geç' : 'Koyu temaya geç', koyuMu() ? 'gunes' : 'ay', temaDegistir);
// Alt sayfaların ortak üst çubuğu: solda Geri, sağda Kapat
export function ust(baslik, { geri, kapat = geri, sag } = {}) {
  const alt = geri !== undefined;
  return el('header', { class: 'top' }, alt ? ikonDugme('Geri', 'geri', () => git(geri)) : el('span', { class: 'top-logo', svg: logo }), el('h1', { tabindex: '-1' }, baslik), sag, alt ? ikonDugme('Kapat', 'kapat', () => git(kapat)) : [temaDugmesi(), ikonDugme('Ayarlar', 'ayar', () => git('ayarlar'))]);
}
let zaman;
export function bildir(yazi, islem) {
  document.querySelector('.toast')?.remove(); clearTimeout(zaman);
  const t = el('div', { class: 'toast', role: 'status' }, el('span', {}, yazi), islem && el('button', { type: 'button', onclick: () => { t.remove(); islem[1](); } }, islem[0]));
  document.body.append(t);
  if (!islem) zaman = setTimeout(() => t.remove(), 3600);
}
export function pencere(baslik, icerik) {
  const d = el('dialog', { 'aria-label': baslik });
  const kapat = () => d.close();
  d.append(el('div', { class: 'stack' }, el('div', { class: 'row between' }, el('h2', {}, baslik), ikonDugme('Kapat', 'kapat', kapat)), icerik(kapat)));
  d.addEventListener('click', e => { if (e.target === d) kapat(); });
  d.addEventListener('close', () => d.remove());
  addEventListener('hashchange', kapat, { once: true });
  document.body.append(d); d.showModal(); return d;
}
export const sor = (baslik, metin, evet, yap) => pencere(baslik, kapat => el('div', { class: 'stack' }, el('p', {}, metin), el('div', { class: 'aksiyon' }, dugme('Vazgeç', kapat), dugme(evet, () => { kapat(); yap(); }, 'btn btn-ana'))));
export async function paylas(baslik, metin) {
  if (navigator.share) { try { await navigator.share({ title: baslik, text: metin }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(metin); bildir('Metin kopyalandı'); }
  catch { pencere(baslik, () => el('textarea', { class: 'alan', rows: '7', readonly: true }, metin)); }
}
