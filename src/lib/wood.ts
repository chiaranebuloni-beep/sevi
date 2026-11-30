import * as THREE from "three";

export const CAP_H = 0.61;

function arc(cx: number, cy: number, r: number, a0: number, a1: number, n = 10) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return pts;
}

/** Profilo del tappo ricampionato a passo costante, così la texture non si deforma. */
export function capProfile(n = 72) {
  const raw = [
    new THREE.Vector2(0.3, 0),
    new THREE.Vector2(0.405, 0),
    ...arc(0.405, 0.022, 0.022, -Math.PI / 2, 0, 6),
    new THREE.Vector2(0.424, 0.08),
    new THREE.Vector2(0.412, CAP_H - 0.09),
    ...arc(0.412 - 0.09, CAP_H - 0.09, 0.09, 0, Math.PI / 2, 12),
    new THREE.Vector2(0, CAP_H),
  ];
  const len = [0];
  for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + raw[i].distanceTo(raw[i - 1]));
  const total = len[len.length - 1];
  const out: THREE.Vector2[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = (total * i) / (n - 1);
    while (j < raw.length - 1 && len[j] < d) j++;
    const f = (d - len[j - 1]) / Math.max(1e-6, len[j] - len[j - 1]);
    out.push(new THREE.Vector2().lerpVectors(raw[j - 1], raw[j], THREE.MathUtils.clamp(f, 0, 1)));
  }
  return out;
}

/* ---------- legno di faggio: venature calcolate nello spazio 3D e stese sul tappo ---------- */
function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(l(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), l(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
    l(l(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), l(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v),
    w
  );
}
const fbm = (x: number, y: number, z: number) => noise(x, y, z) * 0.6 + noise(x * 2.1, y * 2.1, z * 2.1) * 0.28 + noise(x * 4.3, y * 4.3, z * 4.3) * 0.12;

/**
 * Disegna la venatura del faggio su una tela 1024x512. NON gira sul sito: il risultato è salvato in
 * public/textures/wood.webp, perché calcolarlo sul telefono bloccava la pagina per qualche secondo.
 * Per rigenerarlo: pagina temporanea che chiama makeWoodCanvas(capProfile()) e salva la tela.
 */
export function makeWoodCanvas(profile: THREE.Vector2[]) {
  const W = 1024, H = 512;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  // asse degli anelli di crescita: lontano dal tappo e leggermente inclinato → fiammature
  const ax = 1.35, az = 0.5;
  const d = new THREE.Vector3(0.16, 1, 0.07).normalize();
  const light = [232, 206, 170], dark = [196, 158, 116];
  let sideY = H / 2;
  for (let y = 0; y < H; y++) {
    const v = 1 - y / (H - 1);
    const fi = v * (profile.length - 1);
    const i0 = Math.min(profile.length - 2, Math.floor(fi));
    const f = fi - i0;
    const r = profile[i0].x + (profile[i0 + 1].x - profile[i0].x) * f;
    const py = profile[i0].y + (profile[i0 + 1].y - profile[i0].y) * f;
    if (Math.abs(py - CAP_H * 0.5) < 0.01) sideY = y;
    for (let x = 0; x < W; x++) {
      const th = (x / W) * Math.PI * 2;
      const X = r * Math.sin(th), Z = r * Math.cos(th);
      const vx = X - ax, vy = py, vz = Z - az;
      const pr = vx * d.x + vy * d.y + vz * d.z;
      const rho = Math.hypot(vx - d.x * pr, vy - d.y * pr, vz - d.z * pr);
      const g = rho * 5.4 + fbm(X * 1.7, py * 0.9, Z * 1.7) * 1.25;
      // anello di crescita: passaggio morbido, con il legno tardivo più scuro e stretto
      const late = Math.pow(0.5 - 0.5 * Math.cos(g * Math.PI * 2), 3);
      const fibre = noise(X * 90, py * 1.6, Z * 90);
      const mott = fbm(X * 3.2, py * 3.2, Z * 3.2);
      const t = THREE.MathUtils.clamp(late * 0.42 + fibre * 0.13 + mott * 0.3 - 0.06, 0, 1);
      const k = (y * W + x) * 4;
      img.data[k] = light[0] + (dark[0] - light[0]) * t;
      img.data[k + 1] = light[1] + (dark[1] - light[1]) * t;
      img.data[k + 2] = light[2] + (dark[2] - light[2]) * t;
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // specchiature tipiche del faggio: piccoli tratti scuri lungo la fibra
  ctx.strokeStyle = "rgba(150,108,66,0.2)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * W, y = Math.random() * H, l = 2 + Math.random() * 7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5), y + l);
    ctx.stroke();
  }
  // emblema Σ inciso a fuoco, al centro del lato (u = 0.5)
  const cx = W / 2, cy = sideY;
  ctx.strokeStyle = "rgba(120,78,40,0.85)";
  ctx.fillStyle = "rgba(120,78,40,0.9)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 27, 37, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 27, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 13, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "600 40px 'Times New Roman', Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Σ", cx, cy + 2);

  return cv;
}

