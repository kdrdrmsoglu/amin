import { kaydet, durum } from '../storage.js';
import { enYakin } from '../prayers.js';
import { el, dugme, pencere, bildir } from '../ui.js';
import { ciz } from '../app.js';

export function yerPenceresi(veri) {
  pencere('Konum', kapat => {
    const hata = el('p', { class: 'small', role: 'alert', style: 'color:var(--danger);font-weight:600' });
    const sec = y => { kaydet({ yer: y }); kapat(); ciz(); bildir(`Vakitler ${y.ad} için gösteriliyor`); };
    const gps = dugme('Konumumu bul', () => {
      hata.textContent = '';
      if (!navigator.geolocation) { hata.textContent = 'Bu cihaz konum vermiyor. Aşağıdan il ve ilçe seçin.'; return; }
      gps.disabled = true; gps.lastChild.textContent = 'Konum aranıyor';
      const bitir = () => { gps.disabled = false; gps.lastChild.textContent = 'Konumumu bul'; };
      navigator.geolocation.getCurrentPosition(k => {
        bitir(); if (!gps.isConnected) return;
        const c = { lat: k.coords.latitude, lon: k.coords.longitude }, y = enYakin(veri.iller, c);
        // Türkiye dışında ilçe adı ve Türkiye saati kullanılmaz
        const tr = y.km < 45 && (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Istanbul' || y.km < 25);
        sec({ ad: tr ? y.ad : 'Konumum', il: tr ? y.il : '', ...c, tr });
      }, e => { bitir(); hata.textContent = e.code === 1 ? 'Konum izni verilmedi. Tarayıcı ayarından izin verin ya da aşağıdan seçin.' : 'Konum bulunamadı. Tekrar deneyin ya da aşağıdan seçin.'; }, { timeout: 12000, maximumAge: 6e5 });
    }, 'btn btn-ana', 'yer');
    const opt = l => l.map(([v, a]) => el('option', { value: v }, a));
    const ilce = el('select', { class: 'alan', id: 'ilce' }), il = el('select', { class: 'alan', id: 'il', onchange: () => doldur() }, opt(Object.keys(veri.iller).map(x => [x, x])));
    const doldur = () => ilce.replaceChildren(...opt(veri.iller[il.value].map((x, i) => [i, x[0]])));
    il.value = veri.iller[durum.yer?.il] ? durum.yer.il : 'Ankara'; doldur();
    const i = veri.iller[il.value].findIndex(x => x[0] === durum.yer?.ad); if (i > 0) ilce.value = i;
    return el('div', { class: 'stack' }, gps, hata, el('h3', {}, 'Listeden seç'),
      el('label', { for: 'il' }, 'İl', il), el('label', { for: 'ilce' }, 'İlçe', ilce),
      dugme('Bu yeri kullan', () => { const [ad, lat, lon] = veri.iller[il.value][+ilce.value]; sec({ ad: ad === 'Merkez' ? il.value : ad, il: il.value, lat, lon, tr: true }); }),
      el('p', { class: 'small muted' }, 'Konumunuz bu cihazdan dışarı gönderilmez.'));
  });
}
