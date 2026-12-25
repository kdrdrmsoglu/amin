import { durum, kaydet, profil, cocukMu, kadinMi } from '../storage.js';
import { anlik, namazAdimlari, DURUS, POZ } from '../prayers.js';
import { el, dugme, ikon, ikonDugme, ust, git, bag, uyari, bildir } from '../ui.js';
import { namazCiz, onYukle } from '../illustrations.js';
import { sus, duaSesi, kisaSes, turkceSes } from '../audio.js';
import { calDugmesi, altDugmeler, okumaAyari } from '../player.js';

export const rekat = b => b.say ?? `${b.rek} rekât`;
export function okunan(d, cocuk = false) {
  return el('ul', {}, d.satirlar.map((s, i) => el('li', { 'data-satir': i }, durum.arapca && el('p', { class: 'ar', lang: 'ar' }, s.ar), el('p', { class: 'lat' }, s.ok), durum.anlam && !cocuk && el('p', { class: 'muted' }, s.an))),
    durum.anlam && cocuk && el('li', {}, el('p', { class: 'muted' }, d.cocuk)));
}
const SEKME = [['vakit', 'Vakit'], ['ozel', 'Özel'], ['nafile', 'Nafile'], ['bilgi', 'Bilgiler']];
const kalem = b => el('li', {}, bag('namaz/' + b.id, 'satir', el('span', { class: 'grow' }, b.ad, b.ne && el('span', { class: 'muted small', style: 'display:block' }, b.ne)), el('span', { class: 'muted small rek' }, rekat(b)), ikon('ileri', 20)));
function liste(sekme, veri) {
  const a = durum.yer && anlik(durum.yer), id = a && (a.onceki.id === 'imsak' ? 'sabah' : a.onceki.id === 'gunes' ? 'ogle' : a.onceki.id), D = veri.diger;
  const kart = (n, acik, etiket) => el('details', { class: 'card vakit-kart', open: acik, name: 'vakit' }, el('summary', {}, el('span', { class: 'lead' }, n.ad), el('span', { class: 'row' }, etiket && el('span', { class: 'tag tag-ana' }, etiket), ikon('ileri', 20))),
    n.ne && el('p', { class: 'muted small vakit-ne' }, n.ne), el('ul', { class: 'liste' }, n.b.map(kalem)));
  const icerik = {
    vakit: () => [el('div', { class: 'cizim cizim-kart cizim-alcak' }, namazCiz(profil().tip, 'oturus')), veri.namaz.map(n => kart(n, n.id === id, n.id === id && (a.onceki.id === 'gunes' ? 'Sıradaki' : 'Şimdi')))],
    ozel: () => D.ozel.map(n => kart(n)),
    nafile: () => [el('p', { class: 'muted' }, 'Nafile namazlar farz değildir, isteyerek kılınır. Güneş doğarken, tam tepedeyken ve batarken kılınmaz.'), el('ul', { class: 'card liste' }, D.nafile.map(kalem))],
    bilgi: () => el('ul', { class: 'card liste' }, [{ id: 'duruslar', ad: 'Duruşların isimleri', ne: 'Kıyam, rükû, secde ve diğerleri' }, ...D.bilgi].map(x => el('li', {}, bag('namaz/bilgi/' + x.id, 'satir', el('span', { class: 'grow' }, x.ad, el('span', { class: 'muted small', style: 'display:block' }, x.ne)), ikon('ileri', 20))))),
  }[sekme]();
  return { baslik: 'Namaz', dugum: el('div', { class: 'stack' }, ust('Namaz'),
    el('nav', { class: 'parca kaydir', 'aria-label': 'Namaz bölümleri' }, SEKME.map(([k, ad]) => el('a', { href: '#/namaz' + (k === 'vakit' ? '' : '/' + k), 'aria-current': k === sekme ? 'page' : null }, ad))),
    icerik, sekme !== 'bilgi' && uyari('Bu rehber öğrenmek ve alıştırma yapmak içindir. Hanefi mezhebinde namaz sırasında ekrandan okumak namazı bozabilir. Önce izleyin, sonra ezberden kılın.')) };
}
// Duruş çiziminin altındaki ad şeridi
const pozAdi = p => el('p', { class: 'poz-ad' }, el('b', {}, POZ[p][0]), el('span', {}, POZ[p][1]));
function duruslar() {
  const p = profil(), k = kadinMi(p) ? 1 : 0, nasil = { celse: 'oturus' };
  return { baslik: 'Duruşların isimleri', dugum: el('div', { class: 'stack' }, ust('Duruşların isimleri', { geri: 'namaz/bilgi', kapat: 'namaz' }),
    ['tekbir', 'kiyam', 'ruku', 'kavme', 'secde', 'celse', 'oturus', 'selam-sag', 'selam-sol'].map(x => { const d = DURUS[nasil[x] ?? x]; return el('section', { class: 'cizim cizim-kart cizim-poz' }, namazCiz(p.tip, x), pozAdi(x), d && el('p', { class: 'muted small' }, d[k])); })) };
}
function bilgi(x, veri) {
  const dua = x.dua && veri.sure.find(s => s.id === x.dua);
  return { baslik: x.ad, kapat: sus, dugum: el('div', { class: 'stack' }, ust(x.ad, { geri: 'namaz/bilgi', kapat: 'namaz' }), el('p', { class: 'lead' }, x.ne),
    (x.bolum || []).map(([ad, m, sira]) => el('section', { class: 'card stack' }, ad && el('h2', {}, ad), el(sira ? 'ol' : 'ul', { class: sira ? 'sira' : 'madde' }, m.map(y => el('li', {}, sira ? el('div', {}, y) : y))))),
    x.zikir && el('ul', { class: 'card liste zikirler' }, x.zikir.map(([ok, ar, an, kez]) => el('li', {}, durum.arapca && ar && el('p', { class: 'ar ar-c', lang: 'ar' }, ar), el('p', { class: 'row wrap orta' }, el('b', {}, ok), kez > 1 && el('span', { class: 'tag tag-yesil num' }, `${kez} kez`)), durum.anlam && el('p', { class: 'muted small' }, an)))),
    dua && el('div', { class: 'card oku' }, el('h2', {}, dua.ad), okunan(dua, cocukMu())), x.not && uyari(x.not)) };
}
export default function namaz([id, no], veri) {
  if (id === 'bilgi' && no) { const x = veri.diger.bilgi.find(y => y.id === no); if (no === 'duruslar') return duruslar(); if (x) return bilgi(x, veri); }
  if (id === 'ozel' || id === 'nafile' || id === 'bilgi') return liste(id, veri);
  const v = [...veri.namaz, ...veri.diger.ozel].find(n => n.b.some(b => b.id === id)), nafile = veri.diger.nafile.find(b => b.id === id), b = nafile ?? v?.b.find(x => x.id === id);
  if (!b) return liste('vakit', veri);
  const vakit = veri.namaz.includes(v), don = vakit ? 'namaz' : nafile ? 'namaz/nafile' : 'namaz/ozel';
  const A = namazAdimlari(b), i = Math.min(A.length, Math.max(1, parseInt(no, 10) || 1)) - 1, a = A[i], p = profil(), cocuk = cocukMu(p), ad = nafile ? b.ad : ['vitir', 'cenaze', 'bayram-r', 'bayram-k'].includes(b.id) ? b.ad : vakit ? `${v.ad} namazı, ${b.ad.toLocaleLowerCase('tr')}` : `${v.ad}, ${b.ad.toLocaleLowerCase('tr')}`;
  const git_ = n => git(`namaz/${id}/${n + 1}`), son = i === A.length - 1;
  const durus = a.durus && DURUS[a.durus][kadinMi(p) ? 1 : 0], dualar = (a.oku || []).map(x => veri.sure.find(s => s.id === x));
  const tekrar = () => { const y = scrollY; dispatchEvent(new CustomEvent('yeniden')); scrollTo(0, y); };
  const ses = () => { let n = 0; return [...dualar.flatMap(d => { const p = duaSesi(d).map(x => x.kuran ? { ...x, satir: n + x.satir } : x); n += d.satirlar.length; return p; }), ...(a.zikir ? kisaSes(a.zikir[1], Math.min(a.kez || 1, 3)) : []), ...(a.metin ? turkceSes(p.tip, a.metin) : [])]; };
  const isaretle = ({ acik, parca: p }) => { for (const x of kok.querySelectorAll('[data-satir]')) x.classList.remove('okunan'); if (acik && p?.satir !== undefined) kok.querySelectorAll('[data-satir]')[p.satir]?.classList.add('okunan'); };
  let kilit; const uyanik = async () => { try { if (document.visibilityState === 'visible') { const k = await navigator.wakeLock?.request('screen'); if (bitti) k?.release(); else kilit = k; } } catch { /* desteklenmiyor */ } };
  let bitti = false; uyanik(); document.addEventListener('visibilitychange', uyanik);
  const vakitTamam = vakit && b.tur === 'farz' && cocuk;
  const kok = el('div', { class: 'stack' },
    el('header', { class: 'top' }, ikonDugme('Namaz listesine dön', 'geri', () => git(don)), el('div', { class: 'grow orta-yazi' }, el('p', { class: 'top-ad' }, ad), el('p', { class: 'small muted num' }, b.rek ? `${a.rek}. rekât / ${b.rek}` : 'Ayakta kılınır')), ikonDugme('Görünüm ve ses', 'ses', () => okumaAyari(tekrar)), ikonDugme('Kapat', 'kapat', () => git(don))),
    el('div', { class: 'cubuk', role: 'progressbar', 'aria-label': 'İlerleme', 'aria-valuemin': 0, 'aria-valuemax': A.length, 'aria-valuenow': i + 1 }, el('i', { style: `width:${(i + 1) / A.length * 100}%` })),
    el('section', { class: 'cizim cizim-kart' }, el('h1', { class: 'tag tag-ana num', tabindex: '-1' }, a.ad, el('span', { class: 'say' }, ` ${i + 1}/${A.length}`)), namazCiz(p.tip, a.poz), pozAdi(a.poz)),
    a.zikir && el('div', { class: 'zikir-metni' }, durum.arapca && el('p', { class: 'ar ar-c', lang: 'ar' }, a.zikir[1]), el('p', { class: 'row wrap orta' }, el('b', {}, a.zikir[0]), a.kez && el('span', { class: 'tag tag-yesil' }, ikon('tik', 16), `${a.kez} kez`)), durum.anlam && el('p', { class: 'muted' }, a.zikir[2])),
    a.metin && el('p', { class: 'zikir-metni' }, el('b', {}, a.metin)),
    (durus || a.not) && el('div', { class: 'card nasil' }, durus && el('p', { class: 'lead' }, durus), a.not && el('p', { class: 'muted' }, a.not)),
    dualar.map(d => el('div', { class: 'card oku' }, el('h2', {}, d.ad), okunan(d, cocuk))),
    altDugmeler(dugme('Geri', () => git_(i - 1), 'btn btn-yan', 'sola', { disabled: i === 0 }), ses().length > 0 && calDugmesi(ses, { degisti: isaretle }),
      son ? dugme('Bitir', () => {
        if (vakitTamam) { const g = (anlik(durum.yer ?? { lat: 39.93, lon: 32.86 })).gun, s = new Set(p.kilinan[g] || []); s.add(v.id); p.kilinan[g] = [...s]; kaydet(); git(''); } else git(don);
        bildir('Allah kabul etsin');
      }, 'btn btn-ileri', 'tik') : el('button', { type: 'button', class: 'btn btn-ileri', onclick: () => git_(i + 1) }, 'İleri', ikon('saga'))));
  if (!son) onYukle(p.tip, A[i + 1].poz);
  return { baslik: `${a.ad}, ${i + 1}. adım`, cerceve: 'odak', dugum: kok, kapat: () => { bitti = true; sus(); kilit?.release?.().catch(() => {}); document.removeEventListener('visibilitychange', uyanik); } };
}
