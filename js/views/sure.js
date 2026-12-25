import { cocukMu, durum, kaydet } from '../storage.js';
import { el, ikon, ikonDugme, ust, bag, bildir } from '../ui.js';
import { sus, caliyor, duaSesi, hizla } from '../audio.js';
import { calDugmesi, okumaAyari } from '../player.js';

const sayi = d => d.tur === 'sure' ? `${d.satirlar.length} ayet` : `${d.satirlar.length} bölüm`;
export default function sure([id], { sure: V }) {
  const d = V.find(x => x.id === id);
  if (d) return oku(d);
  const grup = (ad, tur) => el('section', { class: 'stack' }, el('h2', {}, ad), el('ul', { class: 'card liste sure-liste' }, V.filter(x => x.tur === tur).map(x => el('li', {}, bag('sure/' + x.id, 'satir', el('span', { class: 'no num' }, x.no ?? ikon('dua', 20)), el('span', { class: 'grow' }, x.ad, el('span', { class: 'muted small', style: 'display:block' }, x.ne || sayi(x))), x.adAr ? el('span', { class: 'ar-ad', lang: 'ar' }, x.adAr) : ikon('ileri', 20))))));
  return { baslik: 'Sure ve dualar', dugum: el('div', { class: 'stack' }, ust('Sure ve dualar'), el('p', { class: 'lead muted' }, 'Namazda okunanlar'), grup('Sureler', 'sure'), grup('Dualar', 'dua')) };
}
function oku(d) {
  const cocuk = cocukMu(), govde = el('ol', { class: 'ayetler' }), cubuk = el('i', { style: 'width:0' }), nerede = el('span', { class: 'small muted num' });
  const sesli = duaSesi(d).length > 0, tek = !d.satirlar[0].kuran; // tek: dua baştan sona bir kayıttır
  let satir = 0;
  // Her satır tekrar seçiliyse üç kez çalınır; "satir" ekranda işaretlenecek yeri gösterir.
  const kat = () => durum.tekrar ? 3 : 1;
  const parcalar = () => { return duaSesi(d).flatMap(x => Array(kat()).fill(x)); };
  const goster = () => { nerede.textContent = tek ? '' : `${satir + 1} / ${d.satirlar.length}`; [...govde.children].forEach((x, i) => x.classList.toggle('okunan', caliyor() && !tek && i === satir)); };
  const cal = calDugmesi(parcalar, {
    degisti: p => { const s = p.parca?.satir ?? 0; if (p.acik && s !== satir) govde.children[s]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); satir = p.acik ? s : satir; if (!p.acik) cubuk.style.width = '0'; goster(); },
    ilerledi: o => { cubuk.style.width = `${o * 100}%`; },
  });
  const atla = n => { if (!sesli) return; satir = tek ? 0 : Math.min(d.satirlar.length - 1, Math.max(0, n)); cal.baslat(satir * kat()); };
  const yaz = () => { govde.replaceChildren(...d.satirlar.map((s, i) => el('li', {}, el('button', { type: 'button', class: 'ayet', onclick: () => atla(i) }, el('span', { class: 'small muted num' }, `${i + 1}. ${d.tur === 'sure' ? 'ayet' : 'bölüm'}`), durum.arapca && el('span', { class: 'ar ar-c', lang: 'ar' }, s.ar), el('b', {}, s.ok), durum.anlam && !cocuk && el('span', { class: 'muted' }, s.an))))); goster(); };
  const hizDugme = el('button', { type: 'button', class: 'mini', 'aria-label': 'Okuma hızı', onclick: () => { hizla({ 1: .75, .75: 1.25, 1.25: 1 }[durum.hiz]); hizYaz(); } });
  const hizYaz = () => { hizDugme.textContent = `${String(durum.hiz).replace('.', ',')}x`; hizDugme.style.visibility = tek ? '' : 'hidden'; };
  const tekrar = el('button', { type: 'button', class: 'mini', 'aria-pressed': String(durum.tekrar), onclick: () => { sus(); kaydet({ tekrar: !durum.tekrar }); tekrar.setAttribute('aria-pressed', String(durum.tekrar)); bildir(durum.tekrar ? 'Her bölüm üç kez okunacak' : 'Tekrar kapatıldı'); } }, ikon('tekrar', 18), '3x');
  yaz(); hizYaz();
  return { baslik: d.ad, kapat: sus, dugum: el('div', { class: 'stack' }, ust(d.ad, { geri: 'sure', sag: ikonDugme('Görünüm ve ses', 'ses', () => okumaAyari(() => { yaz(); hizYaz(); })) }),
    el('p', { class: 'row wrap' }, el('span', { class: 'tag num' }, sayi(d)), d.ne && el('span', { class: 'muted' }, d.ne)),
    cocuk && durum.anlam && el('div', { class: 'card cocuk-anlam' }, ikon('yildiz', 22), el('p', { class: 'lead' }, d.cocuk)),
    govde, !sesli && el('p', { class: 'small muted orta-yazi' }, 'Bu duanın ses kaydı henüz eklenmedi.'),
    sesli && el('div', { class: 'alt-sabit calar' }, el('div', { class: 'row' }, el('div', { class: 'cubuk grow' }, cubuk), nerede),
      el('div', { class: 'calar-dugme' }, hizDugme, !tek && ikonDugme('Önceki', 'onceki', () => atla(satir - 1)), cal, !tek && ikonDugme('Sonraki', 'sonraki', () => atla(satir + 1)), tekrar))) };
}
