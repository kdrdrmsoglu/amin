// Sesler hazır mp3 dosyalarıdır; telefonun kendi sesi yalnızca dosya açılamazsa denenir.
// Tek bir <audio> kullanılır: iPhone, kullanıcının dokunuşuyla açılan aynı oynatıcının sıradaki sesi çalmasına izin verir.
import { durum, kaydet, profil } from './storage.js';

const calar = new Audio(); calar.preload = 'auto';
const konusma = globalThis.speechSynthesis;
let kimlik = {}, sira = [], no = 0, olay = {}, isaret = 0, acik = false;

export const seslerYukle = harita => { kimlik = harita; };
const yol = p => p.kuran ? `assets/audio/kuran/${p.kuran.replace(/(#|$)/, '.mp3$1')}` : kimlik[p.metin] ? `assets/audio/${profil()?.tip ?? 'erkek'}/${kimlik[p.metin]}.mp3` : null;

// Parça: { metin, dil, kuran?, satir? }. "kuran" gerçek kıraat kaydının sure ve ayet numarasıdır.
export const tr = (...metin) => metin.filter(Boolean).map(m => ({ metin: m, dil: 'tr' }));
export const arapcaSatir = (s, satir) => ({ metin: s.ar, dil: 'ar', kuran: s.kuran, satir });
export const duaSesi = (d, cocuk, dil = durum.dil) => dil === 'ar' ? d.satirlar.map(arapcaSatir)
  : cocuk ? tr(d.cocuk) : d.satirlar.map((s, i) => ({ metin: s.an, dil: 'tr', satir: i }));

const haber = () => olay.degisti?.({ acik, no, parca: sira[no] });
export const caliyor = () => acik;
export function sus() {
  isaret++; const vardi = acik; acik = false; calar.pause();
  try { konusma?.cancel(); } catch { /* ses yok */ }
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
  const ben = ++isaret, p = sira[no], src = yol(p);
  haber();
  if (!src) { cihazSesi(p, ben); return; }
  calar.onended = () => sonraki(ben);
  calar.onerror = () => { if (ben === isaret) cihazSesi(p, ben); };
  calar.ontimeupdate = () => { if (ben === isaret && calar.duration) olay.ilerledi?.(calar.currentTime / calar.duration); };
  calar.src = src; calar.playbackRate = p.kuran ? 1 : durum.hiz; // Kur'an kıraatinin hızı değiştirilmez
  calar.play().catch(e => { if (ben === isaret && e?.name === 'NotAllowedError') { sus(); olay.hata?.('Sesi başlatmak için düğmeye yeniden dokunun'); } });
}
function cihazSesi(p, ben) {
  const olmadi = () => { if (ben === isaret) { sus(); olay.hata?.('Ses açılamadı. İnternet bağlantınızı kontrol edin.'); } };
  // Kur'an ayeti yapay sese okutulmaz
  if (p.kuran || !konusma || !globalThis.SpeechSynthesisUtterance) { olmadi(); return; }
  const u = new SpeechSynthesisUtterance(p.metin); u.lang = p.dil === 'ar' ? 'ar-SA' : 'tr-TR'; u.rate = durum.hiz;
  u.onend = () => sonraki(ben); u.onerror = olmadi;
  try { konusma.speak(u); } catch { olmadi(); }
}
