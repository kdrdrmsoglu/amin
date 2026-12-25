import { durum, kaydet, profil, cocukMu, profilAdi } from '../storage.js';
import { anlik, saat, kalan, kerahat, tarihUzun, hicri, kible, gunFarki } from '../prayers.js';
import { el, ikon, ikonDugme, dugme, bag, uyari, paylas, git, temaDugmesi } from '../ui.js';
import { logo, koseler } from '../illustrations.js';
import { yerPenceresi } from './location.js';
import { bildirimAyarla } from '../app.js';

const derece = d => d.toLocaleString('tr-TR', { maximumFractionDigits: 1 });

function vakitKarti(a, yer, gun) {
  const sayac = el('p', { class: 'sayac', role: 'timer', 'aria-live': 'off' });
  const paylasim = () => paylas('Namaz vakitleri', `${yer.ad}, ${tarihUzun(gun)}\n${a.bugun.map(v => `${v.ad} ${saat(v.t, yer)}`).join('\n')}`);
  return [el('section', { class: 'vakit', 'aria-label': 'Sıradaki vakit' }, koseler(),
    el('p', { class: 'vakit-ad' }, ikon('saat', 20), `${a.sonraki.ad} vaktine kalan`), sayac,
    el('p', { class: 'tag tag-ana num vakit-saat' }, ikon('saat', 18), `${a.sonraki.ad} ${saat(a.sonraki.t, yer)}`),
    el('div', { class: 'vakit-dugme' }, ikonDugme(durum.bildirim ? 'Hatırlatma açık' : 'Vakti hatırlat', 'zil', () => bildirimAyarla(!durum.bildirim), { 'aria-pressed': String(durum.bildirim) }), ikonDugme('Aylık imsakiye', 'takvim', () => git('araclar/imsakiye')), ikonDugme('Vakitleri paylaş', 'paylas', paylasim))),
  simdi => { sayac.textContent = kalan(a.sonraki.t - simdi); }];
}
function bahce(gun) {
  const p = profil(), kutu = el('div', { class: 'bahce' }), yazi = el('p', { class: 'muted small' });
  const yaz = () => { const n = (p.kilinan[gun] || []).length; yazi.textContent = n === 5 ? 'Bugün beş vakti tamamladın. Maşallah!' : n ? `Bugün ${n} vakit tamamlandı!` : 'Kıldığın her namaz için bir yıldız yak.'; };
  [['sabah', 'Sabah'], ['ogle', 'Öğle'], ['ikindi', 'İkindi'], ['aksam', 'Akşam'], ['yatsi', 'Yatsı']].forEach(([id, ad]) => {
    const b = el('button', { type: 'button', 'aria-pressed': String((p.kilinan[gun] || []).includes(id)), onclick: () => {
      const s = new Set(p.kilinan[gun] || []);
      if (!s.delete(id)) s.add(id);
      p.kilinan[gun] = [...s]; kaydet();
      b.setAttribute('aria-pressed', String(s.has(id))); yaz();
    } }, ikon('yildiz', 38), el('span', {}, ad));
    kutu.append(b);
  });
  yaz();
  return el('section', { class: 'card stack bahce-kart' }, el('h2', { class: 'row orta' }, ikon('filiz'), 'Namaz Bahçem'), kutu, yazi);
}
function bugun(gun, veri, cocuk, yer) {
  const sira = Math.floor(Date.parse(gun) / 864e5), sec = d => d[sira % d.length];
  const dg = veri.dini.gunler.find(g => g.t >= gun), es = veri.esma[sira % 99], ay = sec(veri.ayetler), ders = sec(veri.dersler), aci = yer && kible(yer);
  const n = dg && gunFarki(gun, dg.t), uygulama = '\n\nÂmin — Namaz, Sure ve Meal';
  const kart = (ad, metin, ...c) => el('div', { class: 'card gun-kart' }, el('div', { class: 'row between' }, el('h3', { class: 'muted' }, ad), metin && ikonDugme(`${ad}: paylaş`, 'paylas', () => paylas(ad, metin + uygulama))), ...c);
  return el('section', { class: 'stack' }, el('h2', { class: 'bolum' }, 'Bugün'),
    dg && kart('Yaklaşan dini gün', `${dg.ad}: ${tarihUzun(dg.t)} (${dg.h})`,
      bag('araclar/dini-gunler', 'satir', el('span', { class: 'grow' }, el('b', {}, dg.ad), el('span', { class: 'muted small' }, `${tarihUzun(dg.t)}, ${dg.h}`)), el('span', { class: 'tag tag-ana num' }, n ? `${n} gün` : 'Bugün'))),
    kart('Günün esması', `${es.ad} (${es.ar}): ${es.an}`,
      el('div', { class: 'esma' }, el('div', { class: 'grow' }, el('b', {}, es.ad), el('p', {}, es.an), el('p', { class: 'small muted num' }, `${sira % 99 + 1}/99`)), el('p', { class: 'ar esma-ar', lang: 'ar' }, es.ar)),
      dugme("Zikirmatik'te çek", () => git('araclar/zikirmatik/esma-' + (sira % 99)), 'btn btn-ana btn-kucuk', 'tesbih')),
    aci !== null && aci !== undefined && kart('Kıble', `${yer.ad} için kıble açısı: kuzeyden saat yönünde ${derece(aci)}°`,
      bag('araclar/kible', 'satir', el('span', { class: 'kible-ok', svg: `<svg viewBox="-12 -12 24 24" width="30" height="30" aria-hidden="true"><path d="M0 -11 L8 9 L0 4 L-8 9Z" fill="currentColor" transform="rotate(${aci.toFixed(1)})"/></svg>` }), el('b', { class: 'grow num' }, `${derece(aci)}° kuzeyden`), ikon('ileri', 20))),
    kart('Günün dersi', null, el('b', {}, ders.b), el('p', {}, cocuk ? ders.c : ders.y)),
    kart('Günün ayeti', `${ay.ar}\n${ay.an}\n${ay.yer}`, el('p', { class: 'ar', lang: 'ar' }, ay.ar), el('p', { class: 'lead' }, cocuk ? ay.cocuk : ay.an), el('p', { class: 'muted small' }, ay.yer)));
}
export default function home(_, veri) {
  const p = profil(), yer = durum.yer, cocuk = cocukMu(p), a = yer && anlik(yer);
  const gun = a?.gun ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const h = hicri(gun), ker = el('div'), kok = el('div', { class: 'stack-l' });
  let tikla = null, kart = null, sonKer;
  if (a) [kart, tikla] = vakitKarti(a, yer, gun);
  const kerYaz = simdi => { const k = a && kerahat(a.bugun, simdi), i = k ? +k.bitis : 0; if (i === sonKer) return; sonKer = i; ker.replaceChildren(...(k ? [uyari(el('b', {}, `Kerahat vakti, yaklaşık ${saat(k.bitis, yer)} saatine kadar. `), k.ikindi ? 'Bu sürede yalnızca bugünün ikindi farzı kılınır.' : 'Bu sürede namaz kılınmaz, biraz bekleyin.')] : [])); ker.hidden = !k; };
  kok.append(el('div', { class: 'stack' },
    el('header', { class: 'row ust-ana' },
      el('button', { type: 'button', class: 'yer', onclick: () => yerPenceresi(veri) }, ikon('yer', 20), el('span', {}, yer ? yer.ad : 'Konum seç')),
      el('span', { class: 'grow' }),
      el('a', { href: '#/ayarlar', class: 'profil', 'aria-label': `Profil: ${profilAdi(p)}` }, ikon(cocuk ? 'yildiz' : 'kisi', 20), el('span', {}, p.ad || (cocuk ? 'Çocuk' : 'Yetişkin'))),
      temaDugmesi(), ikonDugme('Ayarlar', 'ayar', () => git('ayarlar'))),
    el('div', { class: 'marka' }, el('span', { svg: logo }), el('div', {}, el('h1', { tabindex: '-1' }, 'Âmin'), el('p', { class: 'muted num' }, tarihUzun(gun) + (h ? `, ${h}` : '')))),
    kart ?? el('section', { class: 'card stack' }, el('h2', {}, yer ? 'Bu konumda vakit hesaplanamıyor' : 'Nerede namaz kılıyorsunuz?'), el('p', { class: 'muted' }, yer ? 'Listeden başka bir yer seçin.' : 'Namaz vakitlerini göstermek için konumunuz gerekli.'), dugme('Konum seç', () => yerPenceresi(veri), 'btn btn-yan', 'yer')),
    ker,
    a && el('ul', { class: 'vakitler', 'aria-label': 'Bugünün vakitleri' }, a.bugun.map(v => {
      const simdi = v.id === a.onceki.id && +v.t === +a.onceki.t, sirada = +v.t === +a.sonraki.t;
      return el('li', { class: simdi ? 'simdi' : sirada ? 'sirada' : '' }, (simdi || sirada) && el('i', {}, simdi ? 'Şimdi' : 'Sıradaki'), v.ad, el('b', {}, saat(v.t, yer)));
    })),
    bag('namaz', 'btn btn-ana btn-buyuk', ikon('oynat', 26), 'Beraber Kılalım')),
    ...(cocuk ? [bahce(gun)] : []), bugun(gun, veri, cocuk, yer));
  return { baslik: 'Ana Sayfa', dugum: kok, saniye: simdi => { tikla?.(simdi); kerYaz(simdi); }, yenile: a && +a.sonraki.t };
}
