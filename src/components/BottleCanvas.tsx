"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { line, reveal, type HeroState } from "@/lib/hero";

/* Misure in decimetri, ricavate dalle foto prodotto e dal PDF dell'etichetta (253 x 88 mm). */
const R = 0.415; // raggio del vetro
const GLASS_H = 1.335; // altezza del vetro visibile sotto il tappo
const LABEL_H = 0.878;
const LABEL_W = 2.532;
const LABEL_Y0 = 0.25; // base etichetta dal fondo
const CAP_H = 0.61;
const TOTAL_H = GLASS_H + CAP_H;
const FOV = 30;
const CAM_Z = 6.4;

/* ---------- profili (rivoluzione attorno all'asse Y) ---------- */
function arc(cx: number, cy: number, r: number, a0: number, a1: number, n = 10) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return pts;
}

function glassProfile() {
  const c = 0.085; // raggio dello spigolo del fondo
  return [
    new THREE.Vector2(0, 0.012),
    new THREE.Vector2(R - c - 0.08, 0),
    ...arc(R - c, c, c, -Math.PI / 2, 0, 12),
    new THREE.Vector2(R, GLASS_H - 0.12),
    ...arc(R - 0.09, GLASS_H - 0.12, 0.09, 0, Math.PI / 2.4, 10),
    new THREE.Vector2(0.3, GLASS_H + 0.02),
    new THREE.Vector2(0.28, GLASS_H + 0.2),
  ];
}

/** Profilo del tappo ricampionato a passo costante, così la texture non si deforma. */
function capProfile(n = 72) {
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

function makeWood(profile: THREE.Vector2[]) {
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

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

/* ---------- bottiglia ---------- */
function Bottle({ state, labels, colors, still = false }: { state: HeroState; labels: string[]; colors: string[]; still?: boolean }) {
  const group = useRef<THREE.Group>(null);
  const textures = useTexture(labels);
  const { viewport, gl } = useThree();
  const n = labels.length;

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const glassGeo = useMemo(() => new THREE.LatheGeometry(glassProfile(), 96), []);
  const cap = useMemo(() => {
    const profile = capProfile();
    return { geo: new THREE.LatheGeometry(profile, 96), map: makeWood(profile) };
  }, []);

  const theta = (LABEL_W / (2 * Math.PI * (R + 0.004))) * Math.PI * 2;
  // il logo SEVI è al 72,3% della larghezza dell'etichetta: lo portiamo davanti (verso +Z)
  const thetaStart = -0.723 * theta;
  const labelGeo = useMemo(() => new THREE.CylinderGeometry(R + 0.004, R + 0.004, LABEL_H, 128, 1, true, thetaStart, theta), [theta, thetaStart]);
  const backGeo = useMemo(() => new THREE.CylinderGeometry(R + 0.002, R + 0.002, LABEL_H, 96, 1, true, thetaStart, theta), [theta, thetaStart]);

  const mats = useMemo(() => {
    return textures.map((t, k) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 16;
      t.needsUpdate = true;
      const planes: THREE.Plane[] = [];
      if (k > 0) planes.push(new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)); // visibile sotto la propria onda
      if (k < n - 1) planes.push(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)); // e sopra quella successiva
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.62, metalness: 0, alphaTest: 0.5, clippingPlanes: planes });
    });
  }, [textures, n]);

  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const bg = useMemo(() => new THREE.Color(colors[0]), [colors]);
  const palette = useMemo(() => colors.map((c) => new THREE.Color(c)), [colors]);
  const sm = useRef({ p: 0, px: 0, py: 0, intro: 0 });
  const halfH = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;

  useFrame(({ clock }, dt) => {
    const g = group.current;
    if (!g) return;
    if (still) {
      // posa fissa, usata per generare le immagini statiche delle bottiglie
      g.rotation.set(0.05, 0.12, 0);
      g.position.set(0, 0, 0);
      g.scale.setScalar(1.62);
      bg.copy(palette[0]);
      return;
    }
    const t = clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 7);
    const s = sm.current;
    s.p += (state.p - s.p) * k;
    s.px += (state.px - s.px) * k * 0.6;
    s.py += (state.py - s.py) * k * 0.6;
    s.intro += (state.intro - s.intro) * (1 - Math.exp(-dt * 2.6));
    const out = 1 - s.intro;

    g.rotation.y = -s.p * Math.PI * 2 + Math.sin(t * 0.55) * 0.16 + s.px * 0.5 - out * 5 - t * (state.auto ?? 0);
    g.rotation.x = 0.07 + s.py * 0.14;
    g.rotation.z = -0.06 + Math.sin(t * 0.8) * 0.012;
    const portrait = viewport.aspect < 0.8;
    const sc = portrait ? 0.78 : 1;
    g.scale.setScalar(sc);
    g.position.y = (portrait ? -0.05 : -0.22) + Math.sin(t * 1.15) * 0.035 - out * out * 4.2;

    // onda che riveste l'etichetta: stessa altezza della linea che cambia lo sfondo in HTML
    let top = 0;
    for (let i = 1; i < n; i++) {
      const L = line(reveal(state.p, i));
      const Y = (2 * L - 1) * halfH;
      const cur = mats[i].clippingPlanes!;
      cur[0].constant = Y;
      const prev = mats[i - 1].clippingPlanes!;
      prev[prev.length - 1].constant = -Y;
      if (L > 0.5) top = i;
    }
    for (let i = 0; i < n; i++) {
      const m = meshes.current[i];
      if (!m) continue;
      const mine = i === 0 ? 1 : reveal(state.p, i);
      const next = i < n - 1 ? reveal(state.p, i + 1) : 0;
      m.visible = mine > 0 && next < 1;
    }
    bg.lerp(palette[top], 1 - Math.exp(-dt * 10));
  });

  return (
    <group ref={group}>
      <group position={[0, -TOTAL_H / 2, 0]}>
        {/* vetro */}
        <mesh geometry={glassGeo}>
          <MeshTransmissionMaterial
            samples={6}
            resolution={512}
            transmission={1}
            thickness={0.35}
            roughness={0.04}
            ior={1.46}
            chromaticAberration={0.02}
            anisotropicBlur={0.1}
            distortion={0}
            color="#f4fbff"
            attenuationColor="#e6f6ff"
            attenuationDistance={3}
            background={bg}
          />
        </mesh>
        {/* etichette: una per isola, tagliate dall'onda */}
        {mats.map((m, i) => (
          <mesh
            key={i}
            ref={(el) => {
              meshes.current[i] = el;
            }}
            geometry={labelGeo}
            material={m}
            position={[0, LABEL_Y0 + LABEL_H / 2, 0]}
          />
        ))}
        {/* retro della carta, visibile attraverso il vetro */}
        <mesh geometry={backGeo} position={[0, LABEL_Y0 + LABEL_H / 2, 0]}>
          <meshStandardMaterial color="#f1ede4" side={THREE.BackSide} roughness={0.9} />
        </mesh>
        {/* tappo in faggio, con l'emblema rivolto in avanti */}
        <mesh geometry={cap.geo} position={[0, GLASS_H - 0.005, 0]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial map={cap.map} bumpMap={cap.map} bumpScale={0.12} roughness={0.72} metalness={0} />
        </mesh>
      </group>
    </group>
  );
}

export default function BottleCanvas({ state, labels, colors, still = false }: { state: HeroState; labels: string[]; colors: string[]; still?: boolean }) {
  return (
    <Canvas flat dpr={[1, 2]} camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 0.1, far: 40 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: still }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2.5, 3, 4]} intensity={1.5} />
      <directionalLight position={[-3, 1.5, 2]} intensity={0.5} />
      <Suspense fallback={null}>
        <Bottle state={state} labels={labels} colors={colors} still={still} />
        <Environment resolution={256} frames={1}>
          <mesh scale={30}>
            <sphereGeometry args={[1, 32, 16]} />
            <meshBasicMaterial color="#aeb9c2" side={THREE.BackSide} />
          </mesh>
          <Lightformer form="rect" intensity={3.2} position={[0, 4, 3]} scale={[8, 3, 1]} rotation={[-Math.PI / 3, 0, 0]} />
          <Lightformer form="rect" intensity={2.4} position={[-4.5, 0.5, 2]} scale={[1.2, 6, 1]} rotation={[0, Math.PI / 2.4, 0]} />
          <Lightformer form="rect" intensity={2.8} position={[4.5, 0.8, 1.5]} scale={[0.8, 6, 1]} rotation={[0, -Math.PI / 2.4, 0]} />
          <Lightformer form="rect" intensity={1} position={[0, -3, 2]} scale={[6, 2, 1]} rotation={[Math.PI / 2.5, 0, 0]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
