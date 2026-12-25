import { durum, profil, kadinMi } from '../storage.js';
import { el, dugme, ikon, ust, git, bag, uyari } from '../ui.js';
import { abdestCiz, onYukle } from '../illustrations.js';
import { sus, tr } from '../audio.js';
import { calDugmesi } from '../player.js';

const SEKME = [['adim', 'Abdest'], ['gusul', 'Gusül'], ['teyemmum', 'Teyemmüm'], ['bozanlar', 'Bozanlar']];
const BESMELE = { dil: 'ar', kuran: '001001' };
const ortala = e => requestAnimationFrame(() => { const s = e.querySelector('[aria-current]'); if (s) e.scrollLeft = s.offsetLeft - e.offsetLeft - (e.clientWidth - s.offsetWidth) / 2; });
export default function abdest([sekme = 'adim', no], { abdest: V }) {
  const mesh = sekme === 'mesh';
  if (!mesh && !SEKME.some(s => s[0] === sekme)) sekme = 'adim';
  const bas = mesh ? ust('Mest ve sargı', { geri: 'abdest/bozanlar', kapat: 'abdest' }) : el('div', { class: 'stack' }, ust('Abdest'),
    el('nav', { class: 'parca kaydir', 'aria-label': 'Abdest bölümleri' }, SEKME.map(([id, ad]) => el('a', { href: '#/abdest' + (id === 'adim' ? '' : '/' + id), 'aria-current': id === sekme ? 'page' : null }, ad))));
  if (sekme !== 'adim') {
    const d = V[sekme];
    return { baslik: mesh ? 'Mest ve sargı' : SEKME.find(s => s[0] === sekme)[1], dugum: el('div', { class: 'stack' }, bas, el('p', { class: 'lead' }, d.giris),
      el('div', { class: 'card' }, d.adim ? el('ol', { class: 'sira' }, d.adim.map(([ad, t, f]) => el('li', {}, el('div', {}, el('h3', {}, ad, ' ', !!f && el('span', { class: 'tag' }, 'Farz')), el('p', { class: 'muted' }, t))))) : el('ul', { class: 'madde' }, d.madde.map(m => el('li', {}, m)))),
      (d.not_ || d.bozmaz) && uyari(d.not_ || d.bozmaz),
      sekme === 'bozanlar' && bag('abdest/mesh', 'btn btn-yan', 'Mest ve sargı üzerine mesh', ikon('ileri', 20))) };
  }
  const A = V.abdest, i = Math.min(A.length, Math.max(1, parseInt(no, 10) || 1)) - 1, a = A[i], son = i === A.length - 1, tip = profil().tip;
  const ek = a.kadin && kadinMi() ? a.kadin : a.g === 'bas' ? null : a.kucuk, git_ = n => git('abdest/adim/' + (n + 1));
  const cizgi = el('div', { class: 'adimlar', role: 'group', 'aria-label': 'Abdest adımları' }, A.map((x, n) => el('button', { type: 'button', class: n < i ? 'oldu' : '', 'aria-label': `${n + 1}. ${x.b}`, 'aria-current': n === i ? 'step' : null, onclick: () => git_(n) }, el('span', {}, n < i ? ikon('tik', 18) : n + 1), el('small', {}, x.b.split(' ')[0]))));
  ortala(cizgi); if (!son) onYukle(tip, 'a-' + A[i + 1].g);
  const ses = () => [...(durum.dil === 'ar' && a.g === 'niyet' ? [BESMELE] : []), ...tr(a.b + '.', a.t, a.n > 1 && `${a.n} kez.`, ek)];
  return { baslik: `${a.b}, ${i + 1}. adım`, dugum: el('div', { class: 'stack' }, bas, cizgi,
    el('section', { class: 'card adim-kart' }, el('span', { class: 'tag tag-ana rozet num' }, `Adım ${i + 1} / ${A.length}`),
      el('div', { class: 'cizim' }, abdestCiz(tip, a.g)),
      el('h2', {}, a.b), (a.n > 0 || a.farz) && el('p', { class: 'row wrap orta' }, a.n > 0 && el('span', { class: 'tag tag-yesil' }, `${a.n} kez`), a.farz && el('span', { class: 'tag' }, 'Farz')),
      el('p', { class: 'lead' }, a.t), ek && el('p', { class: 'muted' }, ek)),
    el('div', { class: 'alt-sabit uclu' }, dugme('Geri', () => git_(i - 1), 'btn btn-yan', 'sola', { disabled: i === 0 }), calDugmesi(ses),
      son ? dugme('Namaz', () => git('namaz'), 'btn btn-ileri', 'kubbe') : el('button', { type: 'button', class: 'btn btn-ileri', onclick: () => git_(i + 1) }, 'İleri', ikon('saga')))), kapat: sus };
}
