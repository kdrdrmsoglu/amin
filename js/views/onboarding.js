import { PROFILLER, profilEkle } from '../storage.js';
import { el, dugme, ikon, ikonDugme, git } from '../ui.js';
import { logo, profilCiz } from '../illustrations.js';

export function profilSecici(secildi, tipler = Object.keys(PROFILLER)) {
  const kutu = el('div', { class: 'secim', role: 'group', 'aria-label': 'Profil' });
  for (const tip of tipler) {
    const b = el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => { for (const x of kutu.children) x.setAttribute('aria-pressed', String(x === b)); secildi(tip); } },
      el('span', { class: 'portre' }, profilCiz(tip)), el('span', { class: 'tag tag-ana secildi' }, ikon('tik', 16), 'Seçildi'), el('span', {}, PROFILLER[tip]));
    kutu.append(b);
  }
  return kutu;
}
export default function giris() {
  const kok = el('div', { class: 'karsilama' });
  const ilk = () => kok.replaceChildren(
    el('div', { class: 'logo' }, el('span', { class: 'kemer', 'aria-hidden': 'true' }), el('div', { class: 'parla', svg: logo }), el('h1', { tabindex: '-1' }, 'Âmin'), el('p', { class: 'lead muted' }, 'Namaz, Sure ve Meal')),
    el('div', { class: 'stack' }, dugme('Çocuk Modu', () => sec(['kiz', 'erkekcocuk']), 'btn btn-ana btn-buyuk', 'yildiz'), dugme('Yetişkin Modu', () => sec(['kadin', 'erkek']), 'btn btn-yesil btn-buyuk', 'ay'),
      el('p', { class: 'small muted orta-yazi' }, 'Kayıt gerekmez. Bilgileriniz yalnızca bu cihazda kalır.')));
  const sec = tipler => {
    let tip = null;
    const devam = dugme('Devam Et', () => { if (!tip) return; profilEkle(tip); git(''); }, 'btn btn-yesil btn-buyuk', null, { disabled: true });
    kok.replaceChildren(el('header', { class: 'top' }, ikonDugme('Geri', 'geri', ilk)),
      el('div', { class: 'stack' }, el('div', { class: 'orta-yazi' }, el('h1', { tabindex: '-1' }, 'Sana uygun rehberi seç'), el('p', { class: 'muted' }, 'Çizimler ve anlatım seçimine göre hazırlanır.')),
        profilSecici(t => { tip = t; devam.disabled = false; }, tipler), devam));
    kok.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0);
  };
  ilk(); return { baslik: 'Hoş geldiniz', cerceve: 'giris', dugum: kok };
}
