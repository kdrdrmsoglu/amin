// Kur'an ve dualar yalnızca gerçek insan kaydıdır. Türkçe tarif ve niyetler (assets/audio/tr) yapay sestir; Arapça için kullanılmaz.
// Tek bir <audio> kullanılır: iPhone, kullanıcının dokunuşuyla açılan aynı oynatıcının sıradaki sesi çalmasına izin verir.
import { durum, kaydet } from './storage.js';

const calar = new Audio(); calar.preload = 'auto';
let kayit = {}, sira = [], no = 0, olay = {}, isaret = 0, acik = false;

// data/ses.json: dua kimliği ya da Arapça metin -> assets/audio içindeki dosya adı. Kaydı olmayan metin listede yoktur.
export const seslerYukle = harita => { kayit = harita; };
// Türkçe tarif: ses.json "tr" listesinde ad ya da niyet cümlesi -> dosya adı
export const turkceSes = (tip, ad) => kayit.tr[ad] ? [{ dosya: `tr/${tip}/${kayit.tr[ad]}` }] : [];

// Parça: { dosya, kuran?, satir? }
export const kisaSes = (metin, kez = 1) => kayit[metin] ? Array(kez).fill({ dosya: kayit[metin] }) : [];
export const duaSesi = d => d.satirlar[0].kuran ? d.satirlar.map((s, satir) => ({ dosya: 'kuran/' + s.kuran, kuran: true, satir })) : kisaSes(d.id);

const haber = () => olay.degisti?.({ acik, no, parca: sira[no] });
export const caliyor = () => acik;
export function sus() {
  isaret++; const vardi = acik; acik = false; calar.pause();
  if (vardi) haber();
}
export function cal(parcalar, o = {}, bas = 0) {
  sus(); sira = parcalar; olay = o; no = bas; if (!sira[no]) return;
  acik = true; oynat();
}
export function hizla(x) { kaydet({ hiz: x }); if (!sira[no]?.kuran) calar.playbackRate = x; }

function sonraki(ben) {
  if (ben !== isaret) return;
  if (++no < sira.length) { oynat(); return; }
  acik = false; no = 0; haber(); olay.bitti?.();
}
function oynat() {
  const ben = ++isaret, p = sira[no];
  const olmadi = () => { if (ben === isaret) { sus(); olay.hata?.('Ses açılamadı. İnternet bağlantınızı kontrol edin.'); } };
  haber();
  calar.onended = () => sonraki(ben);
  calar.onerror = olmadi;
  calar.ontimeupdate = () => { if (ben === isaret && calar.duration) olay.ilerledi?.(calar.currentTime / calar.duration); };
  calar.src = `assets/audio/${p.dosya.replace(/(#|$)/, '.mp3$1')}`; calar.playbackRate = p.kuran ? 1 : durum.hiz; // Kur'an kıraatinin hızı değiştirilmez
  calar.play().catch(e => { if (ben === isaret && e?.name === 'NotAllowedError') { sus(); olay.hata?.('Sesi başlatmak için düğmeye yeniden dokunun'); } });
}
