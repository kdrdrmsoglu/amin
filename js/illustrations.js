// Karakter çizimleri assets/illustrations içindedir. Ad düzeni: {profil}-{duruş}.webp, abdest için {profil}-a-{organ}.webp
import { el } from './ui.js';
const YOL = 'assets/illustrations/';
const DURUS_AD = { niyet: 'Ayakta niyet', tekbir: 'Tekbir alırken', kiyam: 'Ayakta, eller bağlı', ruku: 'Rükûda, eller dizlerde', kavme: 'Rükûdan doğrulmuş', celse: 'İki secde arasında otururken', secde: 'Secdede', oturus: 'Oturuşta, eller dizlerin üstünde', 'selam-sag': 'Otururken sağa selam verirken', 'selam-sol': 'Otururken sola selam verirken', 'ayakta-sag': 'Ayakta sağa selam verirken', 'ayakta-sol': 'Ayakta sola selam verirken' };
const ABDEST_AD = { niyet: 'Niyet ederken', 'sag-el': 'Sağ elini yıkarken', 'sol-el': 'Sol elini yıkarken', agiz: 'Ağzına su verirken', burun: 'Burnuna su verirken', yuz: 'Yüzünü yıkarken', 'sag-kol': 'Sağ kolunu yıkarken', 'sol-kol': 'Sol kolunu yıkarken', bas: 'Başını mesh ederken', kulak: 'Kulaklarını mesh ederken', boyun: 'Boynunu mesh ederken', 'sag-ayak': 'Sağ ayağını yıkarken', 'sol-ayak': 'Sol ayağını yıkarken' };
const resim = (ad, alt, en, boy, x = {}) => el('img', { src: `${YOL}${ad}.webp`, alt, width: en, height: boy, decoding: 'async', ...x });
const poz = p => ({ kavme: 'niyet', celse: 'oturus' })[p] ?? p;

export const namazCiz = (tip, p) => resim(`${tip}-${poz(p)}`, DURUS_AD[p], 700, 620);
export const abdestCiz = (tip, g) => resim(`${tip}-a-${g}`, ABDEST_AD[g], 840, 744, { class: 'sahne' });
export const profilCiz = tip => resim(`${tip}-profil`, '', 210, 260);
export const yuzCiz = tip => resim(`${tip}-yuz`, '', 40, 40, { class: 'yuz' });
export const onYukle = (tip, ad) => { new Image().src = `${YOL}${tip}-${poz(ad)}.webp`; };

const KEMER = 'V52C22 45 25 41 29 38C30 27 41 24 48 14C55 24 66 27 67 38C71 41 74 45 74 52V';
export const logo = `<svg class="logo-svg" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="lz" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#45896A"/><stop offset="1" stop-color="#1B4F3A"/></linearGradient><linearGradient id="la" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#F6DC9B"/><stop offset="1" stop-color="#D9A24A"/></linearGradient></defs><rect width="96" height="96" rx="23" fill="url(#lz)"/><g fill="none" stroke="url(#la)" stroke-linejoin="round"><path d="M22 80${KEMER}80Z" stroke-width="3"/><path d="M22 80${KEMER}80Z" stroke-width="1.6" transform="translate(48 50.5) scale(.84) translate(-48 -48.5)"/></g><path d="M50 41a13.5 13.5 0 1 0 11.5 20.4A11.2 11.2 0 1 1 50 41z" fill="url(#la)"/><path d="M58.5 41.500q.9 5 5.5 6q-4.6 1-5.5 6q-.9-5-5.5-6q4.6-1 5.5-6z" fill="#F6DC9B"/></svg>`;
// Kartların köşesindeki altın işleme
const KOSE = '<path d="M2 62V2H62M8 50V8H50M2 20H20V2M8 30H30V8" fill="none" stroke="currentColor" stroke-width="1.5"/>';
export const koseler = () => ['sag', 'sol'].map(k => el('span', { class: `kose ${k}`, 'aria-hidden': 'true', svg: `<svg viewBox="0 0 64 64" width="64" height="64">${KOSE}</svg>` }));
