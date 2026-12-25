import { durum, kaydet, sifirla, profilAdi, PROFILLER, profilEkle } from '../storage.js';
import { el, dugme, ikon, ikonDugme, ust, parca, anahtar, pencere, sor, bildir, git } from '../ui.js';
import { yuzCiz } from '../illustrations.js';
import { gorunumUygula, bildirimAyarla, ciz, SURUM } from '../app.js';
import { hizSecici } from '../player.js';
import { yerPenceresi } from './location.js';
import { profilSecici } from './onboarding.js';

function profilPenceresi(p) {
  let tip = p?.tip;
  pencere(p ? 'Profili düzenle' : 'Profil ekle', kapat => {
    const ad = el('input', { class: 'alan', id: 'pad', maxlength: 24, autocomplete: 'off', value: p?.ad ?? '' }), sec = profilSecici(t => { tip = t; tamam.disabled = false; });
    const tamam = dugme('Kaydet', () => { if (!tip) return; if (p) { p.tip = tip; p.ad = ad.value.trim(); kaydet(); } else profilEkle(tip, ad.value); kapat(); ciz(); }, 'btn btn-ana', null, { disabled: !tip });
    if (p) sec.children[Object.keys(PROFILLER).indexOf(p.tip)].setAttribute('aria-pressed', 'true');
    return el('div', { class: 'stack' }, el('label', { for: 'pad' }, 'İsim (isteğe bağlı)', ad), sec, tamam);
  });
}
export default function ayarlar(_, veri) {
  const b = (ad, ...c) => el('section', { class: 'card stack' }, el('h2', {}, ad), ...c);
  return { baslik: 'Ayarlar', dugum: el('div', { class: 'stack' }, ust('Ayarlar', { geri: '' }),
    b('Profiller', el('ul', { class: 'liste' }, durum.profiller.map(p => el('li', { class: 'row' },
      el('button', { type: 'button', class: 'satir grow', 'aria-pressed': String(p.id === durum.etkin), onclick: () => { kaydet({ etkin: p.id }); ciz(); } }, yuzCiz(p.tip), el('span', { class: 'grow' }, profilAdi(p), p.ad && el('span', { class: 'muted small', style: 'display:block' }, PROFILLER[p.tip])), p.id === durum.etkin && el('span', { class: 'tag tag-ana' }, ikon('tik', 16), 'Seçili')),
      ikonDugme(`${profilAdi(p)}: düzenle`, 'ayar', () => profilPenceresi(p)),
      durum.profiller.length > 1 && ikonDugme(`${profilAdi(p)}: sil`, 'cop', () => sor('Profil silinsin mi?', `${profilAdi(p)} profili ve ilerlemesi bu cihazdan silinir.`, 'Profili sil', () => { const k = durum.profiller.filter(x => x !== p); kaydet({ profiller: k, etkin: k.some(x => x.id === durum.etkin) ? durum.etkin : k[0].id }); ciz(); }))))), dugme('Profil ekle', () => profilPenceresi(), 'btn btn-yan', 'arti')),
    b('Görünüm', parca('Tema', [['acik', 'Açık'], ['koyu', 'Koyu'], ['sistem', 'Cihaza uy']], durum.tema, x => { kaydet({ tema: x }); gorunumUygula(); }),
      el('h3', {}, 'Yazı boyutu'), parca('Yazı boyutu', [['normal', 'Normal'], ['buyuk', 'Büyük'], ['cokbuyuk', 'Çok büyük']], durum.yazi, x => { kaydet({ yazi: x }); gorunumUygula(); })),
    b('Konum', el('p', {}, durum.yer ? [durum.yer.ad, durum.yer.il].filter((x, i, a) => x && a.indexOf(x) === i).join(', ') : 'Henüz seçilmedi'), dugme('Konumu değiştir', () => yerPenceresi(veri), 'btn btn-yan', 'yer')),
    b('Ses ve hatırlatma', el('h3', {}, 'Duaların okunma hızı'), hizSecici(),
      anahtar('Vakit girince hatırlat', durum.bildirim, x => bildirimAyarla(x)), el('p', { class: 'small muted' }, 'Hatırlatma yalnızca Âmin açıkken çalışır.')),
    b('Anlatım', el('p', {}, 'Abdest ve namaz anlatımı Hanefi mezhebine göredir.')),
    b('Bu cihazdaki veriler', dugme('Bütün verileri sil', () => sor('Bütün veriler silinsin mi?', 'Profiller, bahçe, zikirler ve ayarlar silinir. Bu işlem geri alınamaz.', 'Verileri sil', () => { sifirla(); gorunumUygula(); git(''); ciz(); bildir('Veriler silindi'); }), 'btn btn-yan', 'cop')),
    el('details', { class: 'card' }, el('summary', {}, 'Kaynaklar', ikon('ileri', 20)), el('div', { class: 'stack small muted' }, el('p', {}, 'Vakit ve kıble hesabı: adhan-js (MIT). Kur\'an metni: quranenc.com, quran-json (CC BY-SA 4.0). Kur\'an kıraati: Muhammad Othman Haj Ali, sudanese-reciters-ayah-by-ayah (vakıf kaydı, CC BY-NC-ND 4.0, satılamaz). Dua kayıtları: Recitation by Muhammad Jumah for OpenDua, CC BY 4.0 (creativecommons.org/licenses/by/4.0), kesilerek kullanıldı. Türkçe tarif ve niyetler: Supertonic 3 yapay sesi; Arapça okuyuşlarda yapay ses yoktur. Pusula düzeltmesi: geomagnetism, WMM 2025 (Apache 2.0). Yer konumları: GeoNames (CC BY 4.0). Yazı tipleri: Plus Jakarta Sans ve Amiri (OFL). Dini günler: Diyanet takvimine göre yayımlanan listeler.'))),
    el('p', { class: 'small muted num', style: 'text-align:center' }, `Âmin ${SURUM}`)) };
}
