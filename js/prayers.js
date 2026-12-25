// Vakitler cihazda hesaplanır (adhan-js, Diyanet yöntemi). İnternet gerekmez, konum dışarı gönderilmez.
import { Coordinates, CalculationMethod, PrayerTimes, Qibla } from './vendor/adhan.esm.min.js';

export const VAKITLER = [['imsak', 'İmsak', 'fajr'], ['gunes', 'Güneş', 'sunrise'], ['ogle', 'Öğle', 'dhuhr'], ['ikindi', 'İkindi', 'asr'], ['aksam', 'Akşam', 'maghrib'], ['yatsi', 'Yatsı', 'isha']];
export const dilim = yer => yer?.tr === false ? undefined : 'Europe/Istanbul';
const DK = 60000, GUN = 864e5;

// Seçilen yerin saat dilimindeki takvim günü: "2026-12-25"
export function gunAnahtari(t = new Date(), yer) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: dilim(yer), year: 'numeric', month: '2-digit', day: '2-digit', numberingSystem: 'latn', calendar: 'gregory' }).formatToParts(t).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
export const gunKaydir = (k, n) => new Date(Date.parse(k + 'T00:00:00Z') + n * GUN).toISOString().slice(0, 10);
export const gunFarki = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / GUN);
export const saat = (t, yer) => t instanceof Date && !isNaN(t) ? new Intl.DateTimeFormat('tr-TR', { timeZone: dilim(yer), hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t) : '--:--';
const bicim = o => k => new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...o }).format(new Date(k + 'T00:00:00Z'));
export const tarihUzun = bicim({ day: 'numeric', month: 'long', year: 'numeric' });
export const tarihGun = bicim({ day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
export const ayAdi = bicim({ month: 'long', year: 'numeric' });

const HAY = ['Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban', 'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'];
export function hicri(k) {
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date(k + 'T00:00:00Z')).map(x => [x.type, x.value]));
    const ay = HAY[+p.month - 1]; const yil = parseInt(p.year, 10);
    return ay && yil > 1300 && yil < 1600 ? `${+p.day} ${ay} ${yil}` : '';
  } catch { return ''; }
}

export function gunVakitleri(yer, k) {
  const [y, a, g] = k.split('-').map(Number);
  const t = new PrayerTimes(new Coordinates(yer.lat, yer.lon), new Date(y, a - 1, g), CalculationMethod.Turkey());
  return VAKITLER.map(([id, ad, alan]) => ({ id, ad, t: t[alan] }));
}
export function anlik(yer, simdi = new Date()) {
  const k = gunAnahtari(simdi, yer);
  const bugun = gunVakitleri(yer, k);
  if (bugun.some(v => isNaN(v.t))) return null; // Kutup bölgeleri
  const dun = gunVakitleri(yer, gunKaydir(k, -1)), yarin = gunVakitleri(yer, gunKaydir(k, 1));
  const dizi = [...dun, ...bugun, ...yarin];
  const i = dizi.findIndex(v => v.t > simdi);
  return { gun: k, bugun, onceki: dizi[i - 1], sonraki: dizi[i] };
}
export const kalan = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':'); };

export function kerahat(bugun, simdi = new Date()) {
  const b = Object.fromEntries(bugun.map(v => [v.id, +v.t])), n = +simdi;
  if (n >= b.gunes && n < b.gunes + 45 * DK) return { bitis: new Date(b.gunes + 45 * DK), ad: 'Güneş doğuyor' };
  if (n >= b.ogle - 10 * DK && n < b.ogle) return { bitis: new Date(b.ogle), ad: 'Öğle vaktine az kaldı' };
  if (n >= b.aksam - 45 * DK && n < b.aksam) return { bitis: new Date(b.aksam), ad: 'Güneş batıyor', ikindi: true };
  return null;
}
export const kible = yer => Qibla(new Coordinates(yer.lat, yer.lon));
export function mesafe(a, b) {
  const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(x)));
}
export function enYakin(iller, konum) {
  let en = null;
  for (const [il, liste] of Object.entries(iller)) for (const [ad, lat, lon] of liste) {
    const km = mesafe(konum, { lat, lon });
    if (!en || km < en.km) en = { il, ad: ad === 'Merkez' ? il : ad, km };
  }
  return en;
}
// Seçilen namazı, okunacaklarıyla birlikte tek tek hareketlere böler (Hanefi).
// Duruş anlatımı: [erkek, kadın]
export const DURUS = {
  tekbir: ['Ellerini kulak hizasına kaldır.', 'Ellerini omuz hizasına kaldır.'],
  kiyam: ['Sağ elini sol elinin üstüne koy, göbeğinin altında bağla.', 'Sağ elini sol elinin üstüne koy, göğsünün üstünde bağla.'],
  ruku: ['Dizlerini tut, sırtını düz yap.', 'Hafifçe eğil, ellerini dizlerine koy, dizlerini biraz bük.'],
  secde: ['Dirseklerini yerden ve yanlarından uzak tut.', 'Kollarını yanlarına yaklaştır, toplu dur.'],
  oturus: ['Sol ayağının üzerine otur, sağ ayağını dik tut.', 'Ayaklarını sağ yana çıkar, öylece otur.'],
};
export function namazAdimlari(b) {
  const A = [], e = (poz, ad, rek, x = {}) => A.push({ poz, ad, rek, ...x });
  const SURE = ['kevser', 'ihlas', 'felak', 'nas'];
  e('niyet', 'Niyet', 1, { metin: b.niyet, not: 'Kıbleye dön. Niyeti kalbinden geçirmen yeterlidir.' });
  e('tekbir', 'Başlangıç tekbiri', 1, { zikir: ['Allâhü ekber', 'اللّٰهُ أَكْبَرُ', 'Allah en büyüktür.'], durus: 'tekbir' });
  for (let r = 1; r <= b.rek; r++) {
    const oturus2 = r === 2 && b.rek > 2;
    if (r === 1 || (r === 3 && b.tur === 'gayri')) e('kiyam', 'Kıyam', r, { oku: ['subhaneke'], durus: 'kiyam', not: 'Ardından içinden "Eûzü billâhi mineşşeytânirracîm" de.' });
    e('kiyam', 'Kıyam', r, { oku: ['fatiha'], durus: 'kiyam', not: 'Bitince "Âmin" de.' });
    if (b.tur !== 'farz' || r <= 2) e('kiyam', 'Kıyam', r, { oku: [SURE[r - 1]], durus: 'kiyam', not: 'Bildiğin başka bir sureyi de okuyabilirsin.' });
    if (b.tur === 'vitir' && r === 3) {
      e('tekbir', 'Kunut tekbiri', r, { zikir: ['Allâhü ekber', 'اللّٰهُ أَكْبَرُ', 'Allah en büyüktür.'], durus: 'tekbir', not: 'Ellerini kaldır, sonra yeniden bağla.' });
      e('kiyam', 'Kunut', r, { oku: ['kunut'], durus: 'kiyam' });
    }
    e('ruku', 'Rükû', r, { kez: 3, zikir: ['Sübhâne rabbiyel azîm', 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', 'Yüce Rabbim her eksiklikten uzaktır.'], durus: 'ruku', not: '"Allâhü ekber" diyerek eğil.' });
    e('kavme', 'Doğrulma', r, { zikir: ['Semiallâhü limen hamideh. Rabbenâ lekel hamd', 'سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ رَبَّنَا لَكَ الْحَمْدُ', 'Allah kendisine hamd edeni işitir. Rabbimiz, hamd sanadır.'], not: 'Dik dur, kolların yanında olsun.' });
    const secde = n => e('secde', `${n}. secde`, r, { kez: 3, zikir: ['Sübhâne rabbiyel a\'lâ', 'سُبْحَانَ رَبِّيَ الْأَعْلَى', 'En yüce Rabbim her eksiklikten uzaktır.'], durus: 'secde', not: '"Allâhü ekber" diyerek secdeye var. Alnın ve burnun yere değsin.' });
    secde(1);
    e('oturus', 'Kısa oturuş', r, { zikir: ['Allâhü ekber', 'اللّٰهُ أَكْبَرُ', 'Allah en büyüktür.'], durus: 'oturus', not: 'İki secde arasında kısa bir süre otur.' });
    secde(2);
    if (oturus2) e('oturus', 'İlk oturuş', r, { oku: b.tur === 'gayri' ? ['ettehiyyatu', 'salli', 'barik'] : ['ettehiyyatu'], durus: 'oturus', not: 'Bitince "Allâhü ekber" diyerek ayağa kalk.' });
    if (r === b.rek) {
      e('oturus', 'Son oturuş', r, { oku: ['ettehiyyatu', 'salli', 'barik', 'rabbena'], durus: 'oturus' });
      e('selam', 'Selam', r, { zikir: ['Esselâmü aleyküm ve rahmetullâh', 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ', 'Selam ve Allah\'ın rahmeti üzerinize olsun.'], not: 'Önce sağa, sonra sola dönerek söyle.', kez: 2 });
    }
  }
  return A;
}
