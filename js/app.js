import { durum, kaydet, profil } from './storage.js';
import { anlik } from './prayers.js';
import { seslerYukle } from './audio.js';
import { el, ikon, dugme, bildir } from './ui.js';
import giris from './views/onboarding.js';
import home from './views/home.js';
import abdest from './views/abdest.js';
import namaz from './views/namaz.js';
import sure from './views/sure.js';
import araclar from './views/tools.js';
import ayarlar from './views/settings.js';

export const SURUM = '1.4.0 (26.12.2026)';
const MENU = [['', 'Ana Sayfa', 'ev', home], ['abdest', 'Abdest', 'damla', abdest], ['namaz', 'Namaz', 'kubbe', namaz], ['sure', 'Sure', 'kitap', sure], ['araclar', 'Araçlar', 'canta', araclar]];
const DOSYA = { abdest: 'abdest', namaz: 'namaz', diger: 'namaz-diger', sure: 'sure-dua', esma: 'esma', ayetler: 'ayetler', dersler: 'dersler', dini: 'dini-gunler', ses: 'ses', iller: 'iller' };
const kok = document.getElementById('app'), nav = document.querySelector('.nav');
const karanlik = matchMedia('(prefers-color-scheme: dark)');
let veri = null, ekran = null, sonTip = null, sonYol = null, sonrakiVakit = null;

export const koyuMu = () => durum.tema === 'koyu' || (durum.tema === 'sistem' && karanlik.matches);
export function gorunumUygula() {
  const h = document.documentElement;
  h.dataset.theme = koyuMu() ? 'dark' : 'light'; h.dataset.text = durum.yazi;
  document.querySelector('meta[name=theme-color]').content = koyuMu() ? '#122831' : '#FBF8F0';
}
export function temaDegistir() { kaydet({ tema: koyuMu() ? 'acik' : 'koyu' }); gorunumUygula(); ciz(); }

export async function bildirimAyarla(ac) {
  if (ac && !durum.yer) { bildir('Önce konum seçin'); return false; }
  if (ac && globalThis.Notification && Notification.permission === 'default') { try { await Notification.requestPermission(); } catch { /* eski tarayıcı */ } }
  kaydet({ bildirim: ac }); ciz();
  bildir(ac ? 'Âmin açıkken vakit girince haber verilecek' : 'Hatırlatma kapatıldı'); return true;
}
async function haberVer(v) {
  const metin = `${v.ad} vakti girdi`;
  bildir(metin); try { navigator.vibrate?.([200, 100, 200]); } catch { /* titreşim yok */ }
  try { if (Notification.permission === 'granted') { const r = await navigator.serviceWorker.getRegistration(); await r?.showNotification('Âmin', { body: metin, icon: 'assets/icons/icon-192.png', tag: 'vakit', lang: 'tr' }); } } catch { /* bildirim yok */ }
}
function menuCiz(bolum) {
  nav.replaceChildren(el('ul', {}, MENU.map(([id, ad, ik]) => el('li', {}, el('a', { href: '#/' + id, 'aria-current': id === bolum ? 'page' : null }, el('span', {}, ikon(ik)), el('span', {}, ad))))));
}
export function ciz() {
  if (!veri) return;
  const [bolum = '', ...alt] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return ''; } });
  const yol = location.hash, yeni = yol !== sonYol;
  try { ekran?.kapat?.(); } catch { /* eski ekran */ }
  const ac = !profil() ? giris : bolum === 'ayarlar' ? ayarlar : (MENU.find(m => m[0] === bolum) ?? MENU[0])[3];
  try { ekran = ac(alt, veri); }
  catch (e) { console.error(e); ekran = { baslik: 'Hata', dugum: hataKutusu('Bu ekran açılamadı.') }; }
  document.body.className = ekran.cerceve ?? ''; document.title = `${ekran.baslik} | Âmin`;
  kok.replaceChildren(ekran.dugum); menuCiz(bolum);
  ekran.saniye?.(new Date());
  if (yeni && sonYol !== null) { scrollTo(0, 0); kok.querySelector('h1')?.focus({ preventScroll: true }); }
  sonYol = yol;
  const tip = profil()?.tip; if (tip && tip !== sonTip && 'serviceWorker' in navigator) sesleriSakla();
  sonTip = tip;
}
const hataKutusu = metin => el('div', { class: 'card stack', role: 'alert' }, el('h1', { tabindex: '-1' }, metin), dugme('Tekrar Dene', () => location.reload(), 'btn btn-ana', 'sifirla'), dugme('Ana Sayfa', () => { location.hash = '#/'; location.reload(); }));

function saniye() {
  const simdi = new Date();
  if (durum.yer) {
    if (sonrakiVakit && simdi >= sonrakiVakit.t) { if (durum.bildirim && simdi - sonrakiVakit.t < 6e4) haberVer(sonrakiVakit); sonrakiVakit = null; }
    if (!sonrakiVakit || sonrakiVakit.yer !== durum.yer) { const s = anlik(durum.yer, simdi)?.sonraki; sonrakiVakit = s ? { ...s, yer: durum.yer } : null; }
  }
  if (ekran?.yenile && simdi >= ekran.yenile) ciz(); else ekran?.saniye?.(simdi);
}
let gun = new Date().toDateString();
const uyan = () => { if (document.visibilityState !== 'visible') return; const g = new Date().toDateString(); if (g !== gun) { gun = g; ciz(); } else saniye(); };

async function yukle(ad) {
  const r = await fetch(`data/${ad}.json`); if (!r.ok) throw new Error(`${ad}: ${r.status}`); return r.json();
}
async function basla() {
  gorunumUygula(); karanlik.addEventListener('change', () => { gorunumUygula(); ciz(); });
  addEventListener('hashchange', ciz); addEventListener('yeniden', ciz);
  addEventListener('durum-degisti', () => { gorunumUygula(); if (!document.querySelector('dialog[open]')) ciz(); });
  addEventListener('kayit-yok', () => bildir('Tarayıcı kayda izin vermiyor. Ayarlarınız kapatınca silinir.'));
  try { veri = Object.fromEntries(await Promise.all(Object.entries(DOSYA).map(async ([k, d]) => [k, await yukle(d)]))); }
  catch (e) { console.error(e); kok.replaceChildren(hataKutusu('Uygulama yüklenemedi. İnternet bağlantınızı kontrol edin.')); return; }
  seslerYukle(veri.ses); ciz(); setInterval(saniye, 1000); document.addEventListener('visibilitychange', uyan); addEventListener('pageshow', uyan);
  sunucusuz();
}
// Çevrimdışı çalışma ve güncelleme: yeni sürüm, kullanıcı isteyince devreye girer.
async function sunucusuz() {
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  const vardi = !!navigator.serviceWorker.controller; let yenilendi = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi && !yenilendi) { yenilendi = true; location.reload(); } });
  try {
    const r = await navigator.serviceWorker.register('sw.js');
    const oner = w => bildir('Yeni sürüm hazır', ['Güncelle', () => w.postMessage('gec')]);
    if (r.waiting && vardi) oner(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) oner(w); }); });
  } catch (e) { console.warn('Çevrimdışı kayıt yapılamadı', e); }
}
// Seçili profilin sesleri arka planda indirilir; sonra internetsiz de dinlenir. Veri tasarrufu açıksa yalnızca dinlenenler saklanır.
export async function sesleriSakla() {
  const p = profil(); if (!p || !veri || navigator.connection?.saveData) return;
  try {
    const kuran = veri.sure.flatMap(d => d.satirlar).filter(s => s.kuran).map(s => `assets/audio/kuran/${s.kuran.split('#')[0]}.mp3`);
    (await navigator.serviceWorker.ready).active.postMessage({ sakla: [...kuran, ...Object.values(veri.ses).filter(k => typeof k === 'string').map(k => `assets/audio/${k}.mp3`), ...Object.values(veri.ses.tr).map(k => `assets/audio/tr/${p.tip}/${k}.mp3`)] });
  } catch { /* çevrimdışı saklama yok */ }
}
basla();
