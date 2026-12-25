// Dinleme düğmesi, ses dili seçimi ve okuma ayarları: abdest, namaz ve sure ekranları ortak kullanır.
import { durum, kaydet } from './storage.js';
import { cal, sus, caliyor, hizla } from './audio.js';
import { el, ikon, parca, anahtar, pencere, bildir } from './ui.js';

export function calDugmesi(parcalar, { degisti, ilerledi } = {}) {
  const b = el('button', { type: 'button', class: 'cal', onclick: () => caliyor() ? sus() : b.baslat() });
  const yaz = acik => { b.setAttribute('aria-label', acik ? 'Durdur' : 'Dinle'); b.title = acik ? 'Durdur' : 'Dinle'; b.replaceChildren(ikon(acik ? 'durakla' : 'oynat', 30)); };
  b.baslat = (bas = 0) => cal(parcalar(), { degisti: d => { yaz(d.acik); degisti?.(d); }, ilerledi, hata: bildir }, bas);
  yaz(false); return b;
}
export const dilSecici = sec => el('div', { class: 'dil' }, el('span', { class: 'small muted' }, 'Dinleme dili'), parca('Dinleme dili', [['ar', 'Arapça'], ['tr', 'Türkçe']], durum.dil, x => { sus(); kaydet({ dil: x }); sec?.(); }));
export const hizSecici = () => parca('Okuma hızı', [[.75, 'Yavaş'], [1, 'Normal'], [1.25, 'Hızlı']], durum.hiz, hizla);
export const okumaAyari = degisti => pencere('Görünüm ve ses', () => el('div', { class: 'stack' },
  anahtar('Arapça yazıyı göster', durum.arapca, x => { kaydet({ arapca: x }); degisti(); }),
  anahtar('Anlamını göster', durum.anlam, x => { kaydet({ anlam: x }); degisti(); }),
  el('h3', {}, 'Okuma hızı'), hizSecici(), el('p', { class: 'small muted' }, "Kur'an kıraati her zaman kendi hızında çalınır.")));
