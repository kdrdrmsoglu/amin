import { durum, kaydet, profil } from '../storage.js';
import { gunVakitleri, VAKITLER, saat, gunAnahtari, gunKaydir, gunFarki, ayAdi, tarihGun, kible } from '../prayers.js';
import { el, ikon, ikonDugme, dugme, ust, bag, paylas, git, sor } from '../ui.js';
import { koseler } from '../illustrations.js';
import { yerPenceresi } from './location.js';

const yerGerek = (ad, veri) => el('div', { class: 'stack' }, ust(ad, { geri: 'araclar' }), el('div', { class: 'card stack' }, el('p', {}, 'Bu ekran için konumunuz gerekli.'), dugme('Konum seç', () => yerPenceresi(veri), 'btn btn-ana', 'yer')));

function imsakiye([ay], veri) {
  const yer = durum.yer; if (!yer) return yerGerek('Aylık imsakiye', veri);
  const bugun = gunAnahtari(new Date(), yer), bas = (/^\d{4}-(0[1-9]|1[0-2])$/.test(ay || '') && +ay.slice(0, 4) >= 2020 && +ay.slice(0, 4) <= 2099 ? ay : bugun.slice(0, 7)) + '-01';
  const gunler = []; for (let g = bas; g.slice(0, 7) === bas.slice(0, 7); g = gunKaydir(g, 1)) gunler.push([g, gunVakitleri(yer, g).map(v => saat(v.t, yer))]);
  const diger = n => 'araclar/imsakiye/' + (n < 0 ? gunKaydir(bas, -1) : gunKaydir(gunler.at(-1)[0], 1)).slice(0, 7);
  return el('div', { class: 'stack' }, ust('Aylık imsakiye', { geri: 'araclar' }),
    el('div', { class: 'row between' }, ikonDugme('Önceki ay', 'geri', () => git(diger(-1))), el('h2', { style: 'text-align:center' }, ayAdi(bas), el('span', { class: 'muted small', style: 'display:block;font-weight:600' }, yer.ad)), ikonDugme('Sonraki ay', 'ileri', () => git(diger(1)))),
    el('div', { class: 'card', style: 'padding:6px 8px' }, el('table', { class: 'ay' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Gün'), VAKITLER.map(v => el('th', { scope: 'col' }, v[1])))),
      el('tbody', {}, gunler.map(([g, s]) => el('tr', g === bugun ? { class: 'bugun', 'aria-current': 'date' } : {}, el('td', {}, el('b', {}, +g.slice(8))), s.map(x => el('td', {}, x))))))),
    dugme('Bu ayı paylaş', () => paylas('Aylık imsakiye', `${yer.ad}, ${ayAdi(bas)}\nGün: ${VAKITLER.map(v => v[1]).join(' ')}\n` + gunler.map(([g, s]) => `${+g.slice(8)}: ${s.join(' ')}`).join('\n')), 'btn btn-yan', 'paylas'),
    el('p', { class: 'small muted' }, 'Vakitler cihazınızda Diyanet yöntemiyle hesaplanır. Resmî takvimden birkaç dakika farklı olabilir; oruçta Diyanet takvimini esas alın.'));
}
function diniGunler(_, { dini }) {
  const bugun = gunAnahtari(new Date()), son = gunKaydir(bugun, 366), G = dini.gunler.filter(g => g.t >= bugun && g.t <= son);
  return el('div', { class: 'stack' }, ust('Dini günler', { geri: 'araclar' }),
    G.length ? el('ul', { class: 'card liste' }, G.map((g, i) => { const n = gunFarki(bugun, g.t); return el('li', { class: 'row' }, el('span', { class: 'satir grow' }, el('span', { class: 'grow' }, g.ad, el('span', { class: 'muted small', style: 'display:block' }, tarihGun(g.t)), el('span', { class: 'muted small', style: 'display:block' }, g.h)), el('span', { class: 'tag num' + (i ? '' : ' tag-ana') }, n ? `${n} gün` : 'Bugün')), ikonDugme(`${g.ad}: paylaş`, 'paylas', () => paylas(g.ad, `${g.ad}: ${tarihGun(g.t)} (${g.h})`))); }))
      : el('p', { class: 'card' }, 'Yeni yılın takvimi henüz eklenmedi. Uygulama güncellenince burada görünecek.'),
    el('p', { class: 'small muted' }, 'Kandiller ve Kadir Gecesi, yazan günün akşamında başlar.'));
}
const derece = a => a.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
function pusula(a) {
  const cizgi = Array.from({ length: 36 }, (_, i) => `<path d="M0 -92V${i % 3 ? -86 : -80}" transform="rotate(${i * 10})"/>`).join('');
  return el('span', { class: 'pusula-kap', svg: `<svg class="pusula" viewBox="-110 -110 220 220" ${a === null ? 'aria-hidden="true"' : `role="img" aria-label="Kıble kuzeyden ${derece(a)} derece"`}><circle r="100" fill="none" stroke="#E3B866" stroke-width="4"/><g stroke="currentColor" stroke-width="1.5" opacity=".7">${cizgi}</g><g fill="currentColor" opacity=".16"><path d="M0 -62 L10 -10 L62 0 L10 10 L0 62 L-10 10 L-62 0 L-10 -10Z"/></g><g fill="currentColor" font-size="15" font-weight="700" text-anchor="middle"><text y="-62">K</text><text x="68" y="5">D</text><text y="73">G</text><text x="-68" y="5">B</text></g>${a === null ? '' : `<g transform="rotate(${a.toFixed(1)})"><path d="M0 -76 L11 0 L0 -7 L-11 0Z" fill="#F5C45E"/><path d="M0 -7 L11 0 L0 30 L-11 0Z" fill="#C98F35"/></g>`}<circle r="6" fill="#FFF" stroke="#C98F35" stroke-width="3"/></svg>` });
}
function kibleEkrani(_, veri) {
  const yer = durum.yer; if (!yer) return yerGerek('Kıble', veri);
  const a = kible(yer), d = derece(a);
  return el('div', { class: 'stack' }, ust('Kıble', { geri: 'araclar' }),
    el('div', { class: 'vakit kible-kart' }, koseler(), pusula(a),
      el('p', { style: 'text-align:center' }, el('b', { class: 'num', style: 'font-size:1.7rem' }, `${d}°`), el('span', { class: 'vakit-ad' }, `${yer.ad}, kuzeyden sağa`))),
    el('p', { class: 'muted' }, 'Telefonunuzun pusulasında kuzeyi bulun, sonra bu açı kadar sağa dönün.'));
}
const ZIKIR = [['salavat', 'Salavat', 'Allâhümme salli alâ seyyidinâ Muhammed'], ['subhanallah', 'Sübhânallah', 'Allah her eksiklikten uzaktır'], ['elhamdulillah', 'Elhamdülillâh', 'Hamd Allah\'a aittir'], ['allahuekber', 'Allâhü ekber', 'Allah en büyüktür'], ['tevhid', 'Kelime-i tevhid', 'Lâ ilâhe illallâh'], ['havle', 'Lâ havle', 'Lâ havle ve lâ kuvvete illâ billâh'], ['besmele', 'Besmele', 'Bismillâhirrahmânirrahîm']];
function zikirmatik([id], { esma }) {
  const m = /^esma-(\d{1,2})$/.exec(id || ''), e = m && esma[+m[1]];
  const L = e ? [[id, e.ad, e.an], ...ZIKIR] : ZIKIR, z = L.find(x => x[0] === id) || L[0], p = profil(), g = gunAnahtari();
  let n = 0;
  const b = el('b', {}, '0'), tur = el('span', { class: 'small' }, 'Dokun'), top = el('p', { class: 'muted num', style: 'text-align:center' });
  const yaz = () => { b.textContent = n; tur.textContent = n ? (n % 33 ? `33'e ${33 - n % 33} kaldı` : `${n / 33}. tur tamam`) : 'Dokun'; top.textContent = `Bugün toplam ${(p.zikir[g] || 0).toLocaleString('tr-TR')}`; };
  yaz();
  return el('div', { class: 'stack' }, ust('Zikirmatik', { geri: 'araclar' }),
    el('label', {}, el('span', { class: 'sr' }, 'Zikir'), el('select', { class: 'alan', onchange: x => git('araclar/zikirmatik/' + x.target.value) }, L.map(x => el('option', { value: x[0], selected: x === z }, x[1])))),
    e && z[0] === id && el('p', { class: 'ar ar-c', lang: 'ar', style: 'font-size:2.4rem;line-height:1.6' }, e.ar), el('p', { class: 'lead', style: 'text-align:center' }, z[2]),
    el('button', { type: 'button', class: 'zikir', 'aria-label': 'Say', onclick: () => { n++; p.zikir[g] = (p.zikir[g] || 0) + 1; kaydet(); yaz(); try { navigator.vibrate?.(n % 33 ? 15 : [60, 40, 60]); } catch { /* titreşim yok */ } } }, b, tur), top,
    dugme('Sayacı sıfırla', () => n && sor('Sayaç sıfırlansın mı?', 'Bugünkü toplamınız silinmez.', 'Sıfırla', () => { n = 0; yaz(); }), 'btn btn-yan', 'sifirla'));
}
const EKRAN = { imsakiye: [imsakiye, 'Aylık imsakiye', 'takvim', 'Bütün ayın namaz vakitleri'], 'dini-gunler': [diniGunler, 'Dini günler', 'ay', 'Kandiller, Ramazan ve bayramlar'], kible: [kibleEkrani, 'Kıble', 'pusula', 'Bulunduğunuz yerden kıble açısı'], zikirmatik: [zikirmatik, 'Zikirmatik', 'tesbih', 'Kişisel zikir sayacı'] };
export default function araclar([id, ...alt], veri) {
  if (Object.hasOwn(EKRAN, id ?? '')) return { baslik: EKRAN[id][1], dugum: EKRAN[id][0](alt, veri) };
  return { baslik: 'Araçlar', dugum: el('div', { class: 'stack' }, ust('Araçlar'), bag('araclar/kible', 'vakit kible-kart', koseler(), el('span', { class: 'vakit-ad' }, ikon('pusula', 20), 'Kıble'), pusula(durum.yer ? kible(durum.yer) : null), el('span', { class: 'tag tag-ana num' }, durum.yer ? `${durum.yer.ad}: ${derece(kible(durum.yer))}°` : 'Konum seçin')),
    el('ul', { class: 'arac' }, Object.entries(EKRAN).filter(([k]) => k !== 'kible').map(([k, [, ad, ik, ac]]) => el('li', {}, bag('araclar/' + k, 'card', ikon(ik, 34), el('b', {}, ad), el('span', { class: 'muted small' }, ac)))))) };
}
