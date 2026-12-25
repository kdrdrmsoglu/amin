import { durum, kaydet, profil, cocukMu, kadinMi } from '../storage.js';
import { anlik, namazAdimlari, DURUS } from '../prayers.js';
import { el, dugme, ikon, ikonDugme, ust, git, bag, uyari, bildir } from '../ui.js';
import { namazCiz, onYukle } from '../illustrations.js';
import { sus, tr, duaSesi } from '../audio.js';
import { calDugmesi, dilSecici, okumaAyari } from '../player.js';

export const rekat = b => `${b.rek} rekât`;
export function okunan(d, cocuk = false) {
  return el('ul', {}, d.satirlar.map((s, i) => el('li', { 'data-satir': i }, durum.arapca && el('p', { class: 'ar', lang: 'ar' }, s.ar), el('p', { class: 'lat' }, s.ok), durum.anlam && !cocuk && el('p', { class: 'muted' }, s.an))),
    durum.anlam && cocuk && el('li', {}, el('p', { class: 'muted' }, d.cocuk)));
}
function liste(veri) {
  const a = durum.yer && anlik(durum.yer), id = a && (a.onceki.id === 'imsak' ? 'sabah' : a.onceki.id === 'gunes' ? 'ogle' : a.onceki.id);
  return { baslik: 'Namaz', dugum: el('div', { class: 'stack' }, ust('Namaz'), el('div', { class: 'cizim cizim-kart cizim-alcak' }, namazCiz(profil().tip, 'oturus')), el('p', { class: 'lead' }, 'Hangi namazı birlikte kılalım?'),
    uyari('Bu rehber öğrenmek ve alıştırma yapmak içindir. Hanefi mezhebinde namaz sırasında ekrandan okumak namazı bozabilir. Önce izleyin, sonra ezberden kılın.'),
    veri.namaz.map(n => el('details', { class: 'card vakit-kart', open: n.id === id, name: 'vakit' }, el('summary', {}, el('span', { class: 'lead' }, n.ad), el('span', { class: 'row' }, n.id === id && el('span', { class: 'tag tag-ana' }, a.onceki.id === 'gunes' ? 'Sıradaki' : 'Şimdi'), ikon('ileri', 20))),
      el('ul', { class: 'liste' }, n.b.map(b => el('li', {}, bag('namaz/' + b.id, 'satir', el('span', { class: 'grow' }, b.ad), el('span', { class: 'muted' }, rekat(b)), ikon('ileri', 20)))))))) };
}
export default function namaz([id, no], veri) {
  const v = veri.namaz.find(n => n.b.some(b => b.id === id)), b = v?.b.find(x => x.id === id);
  if (!b) return liste(veri);
  const A = namazAdimlari(b), i = Math.min(A.length, Math.max(1, parseInt(no, 10) || 1)) - 1, a = A[i], p = profil(), cocuk = cocukMu(p), ad = b.id === 'vitir' ? 'Vitir' : `${v.ad} namazı, ${b.ad.toLocaleLowerCase('tr')}`;
  const git_ = n => git(`namaz/${id}/${n + 1}`), son = i === A.length - 1;
  const durus = a.durus && DURUS[a.durus][kadinMi(p) ? 1 : 0], dualar = (a.oku || []).map(x => veri.sure.find(s => s.id === x));
  const tekrar = () => { const y = scrollY; dispatchEvent(new CustomEvent('yeniden')); scrollTo(0, y); };
  // Arapça seçiliyse okunan dualar ve tesbihler; okunacak Arapça yoksa ya da Türkçe seçiliyse anlatım çalar.
  const ses = () => {
    const arapca = durum.dil === 'ar' && [...dualar.flatMap(d => duaSesi(d, cocuk)).map((x, n) => ({ ...x, satir: n })), ...(a.zikir ? Array(a.kez || 1).fill({ metin: a.zikir[1], dil: 'ar' }) : [])];
    return arapca?.length ? arapca : [...tr(a.ad + '.', durus, a.metin, a.not), ...dualar.flatMap(d => duaSesi(d, cocuk, 'tr')), ...tr(a.zikir?.[2])];
  };
  const isaretle = ({ acik, parca: p }) => { for (const x of kok.querySelectorAll('[data-satir]')) x.classList.remove('okunan'); if (acik && durum.dil === 'ar') kok.querySelectorAll('[data-satir]')[p?.satir]?.classList.add('okunan'); };
  let kilit; const uyanik = async () => { try { if (document.visibilityState === 'visible') { const k = await navigator.wakeLock?.request('screen'); if (bitti) k?.release(); else kilit = k; } } catch { /* desteklenmiyor */ } };
  let bitti = false; uyanik(); document.addEventListener('visibilitychange', uyanik);
  const vakitTamam = b.tur === 'farz' && cocuk;
  const kok = el('div', { class: 'stack' },
    el('header', { class: 'top' }, ikonDugme('Namaz listesine dön', 'geri', () => git('namaz')), el('div', { class: 'grow orta-yazi' }, el('p', { class: 'top-ad' }, ad), el('p', { class: 'small muted num' }, `${a.rek}. rekât / ${b.rek}`)), ikonDugme('Görünüm ve ses', 'ses', () => okumaAyari(tekrar)), ikonDugme('Kapat', 'kapat', () => git('namaz'))),
    el('div', { class: 'cubuk', role: 'progressbar', 'aria-label': 'İlerleme', 'aria-valuemin': 0, 'aria-valuemax': A.length, 'aria-valuenow': i + 1 }, el('i', { style: `width:${(i + 1) / A.length * 100}%` })),
    el('section', { class: 'cizim cizim-kart' }, el('h1', { class: 'tag tag-ana num', tabindex: '-1' }, a.ad, el('span', { class: 'say' }, ` ${i + 1}/${A.length}`)), namazCiz(p.tip, a.poz)),
    a.zikir && el('div', { class: 'zikir-metni' }, durum.arapca && el('p', { class: 'ar ar-c', lang: 'ar' }, a.zikir[1]), el('p', { class: 'row wrap orta' }, el('b', {}, a.zikir[0]), a.kez && el('span', { class: 'tag tag-yesil' }, ikon('tik', 16), a.poz === 'selam' ? 'Sağa ve sola' : `${a.kez} kez`)), durum.anlam && el('p', { class: 'muted' }, a.zikir[2])),
    a.metin && el('p', { class: 'zikir-metni' }, el('b', {}, a.metin)),
    (durus || a.not) && el('div', { class: 'card nasil' }, durus && el('p', { class: 'lead' }, durus), a.not && el('p', { class: 'muted' }, a.not)),
    dualar.map(d => el('div', { class: 'card oku' }, el('h2', {}, d.ad), okunan(d, cocuk))),
    (dualar.length > 0 || a.zikir) && dilSecici(),
    el('div', { class: 'alt-sabit uclu' }, dugme('Geri', () => git_(i - 1), 'btn btn-yan', 'sola', { disabled: i === 0 }), calDugmesi(ses, { degisti: isaretle }),
      son ? dugme('Bitir', () => {
        if (vakitTamam) { const g = (anlik(durum.yer ?? { lat: 39.93, lon: 32.86 })).gun, s = new Set(p.kilinan[g] || []); s.add(v.id); p.kilinan[g] = [...s]; kaydet(); git(''); } else git('namaz');
        bildir('Allah kabul etsin');
      }, 'btn btn-ileri', 'tik') : el('button', { type: 'button', class: 'btn btn-ileri', onclick: () => git_(i + 1) }, 'İleri', ikon('saga'))));
  if (!son) onYukle(p.tip, A[i + 1].poz);
  return { baslik: `${a.ad}, ${i + 1}. adım`, cerceve: 'odak', dugum: kok, kapat: () => { bitti = true; sus(); kilit?.release?.().catch(() => {}); document.removeEventListener('visibilitychange', uyanik); } };
}
