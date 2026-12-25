// Telefonun yön duyargasından gerçek kuzeye göre bakılan yönü verir.
import { sapma } from './vendor/sapma.esm.min.js';

const R = Math.PI / 180, tam = x => ((x % 360) + 360) % 360;
export const fark = (hedef, yon) => tam(hedef - yon + 180) - 180; // artı: sağa, eksi: sola

// alpha, beta, gamma açılarından ekranın baktığı yön. Telefon yatıkken de dikken de çalışır.
export function yonBul(a, b, g) {
  const [A, B, G] = [a * R, b * R, g * R];
  const x = -Math.cos(B) * Math.sin(A) - (Math.cos(A) * Math.sin(G) + Math.sin(A) * Math.sin(B) * Math.cos(G));
  const y = Math.cos(B) * Math.cos(A) - (Math.sin(A) * Math.sin(G) - Math.cos(A) * Math.sin(B) * Math.cos(G));
  return tam(Math.atan2(x, y) / R);
}
// geldi({ yon, zayif }) her ölçümde çağrılır; dönen işlev dinlemeyi bitirir. Duyarga yoksa yok() çağrılır.
export async function pusulaDinle(yer, geldi, yok) {
  if (!globalThis.DeviceOrientationEvent) { yok('yok'); return () => {}; }
  // iPhone hareket iznini yalnızca düğmeye dokununca sorar; öteki telefonlarda sormadan başlar
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') { yok('izin'); return () => {}; } } catch { yok('izin'); return () => {}; }
  }
  const s = sapma(yer.lat, yer.lon), olay = 'ondeviceorientationabsolute' in globalThis ? 'deviceorientationabsolute' : 'deviceorientation';
  let vx = 0, vy = 0, var_ = false;
  const oku = e => {
    let yon = null, zayif = false;
    if (Number.isFinite(e.webkitCompassHeading)) { if (e.webkitCompassHeading < 0) return; yon = e.webkitCompassHeading; zayif = e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 25; }
    else if (e.absolute && Number.isFinite(e.alpha) && Number.isFinite(e.beta) && Number.isFinite(e.gamma)) yon = yonBul(e.alpha, e.beta, e.gamma);
    if (yon === null) return;
    yon = (yon + s + (screen.orientation?.angle ?? globalThis.orientation ?? 0)) * R;
    // Titremeyi azaltmak için ölçümler yumuşatılır
    const k = var_ ? .2 : 1; vx += (Math.sin(yon) - vx) * k; vy += (Math.cos(yon) - vy) * k; var_ = true;
    geldi({ yon: tam(Math.atan2(vx, vy) / R), zayif });
  };
  addEventListener(olay, oku);
  const z = setTimeout(() => { if (!var_) yok('yok'); }, 2500);
  return () => { clearTimeout(z); removeEventListener(olay, oku); };
}
