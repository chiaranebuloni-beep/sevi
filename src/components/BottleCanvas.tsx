"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { line, reveal, type HeroState } from "@/lib/hero";
import { CAP_H, capProfile } from "@/lib/wood";

/* Misure in decimetri, ricavate dalle foto prodotto e dal PDF dell'etichetta (253 x 88 mm). */
const R = 0.415; // raggio del vetro
const GLASS_H = 1.335; // altezza del vetro visibile sotto il tappo
const LABEL_H = 0.878;
const LABEL_W = 2.532;
const LABEL_Y0 = 0.25; // base etichetta dal fondo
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

/* ---------- bottiglia ---------- */
function Bottle({ state, labels, colors, still = false, lite = false }: { state: HeroState; labels: string[]; colors: string[]; still?: boolean; lite?: boolean }) {
  const group = useRef<THREE.Group>(null);
  // su telefono (lite) le etichette sono a metà risoluzione: pesano un quarto in memoria
  const textures = useTexture(lite ? labels.map((l) => l.replace(".webp", "-m.webp")) : labels);
  // venatura del tappo già calcolata e salvata come immagine (vedi src/lib/wood.ts)
  const wood = useTexture("/textures/wood.webp");
  const { viewport, gl } = useThree();
  const n = labels.length;

  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const glassGeo = useMemo(() => new THREE.LatheGeometry(glassProfile(), 96), []);
  const capGeo = useMemo(() => new THREE.LatheGeometry(capProfile(), lite ? 64 : 96), [lite]);
  useEffect(() => {
    wood.colorSpace = THREE.SRGBColorSpace;
    wood.wrapS = THREE.RepeatWrapping;
    wood.anisotropy = 8;
    wood.needsUpdate = true;
  }, [wood]);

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
          {lite ? (
            // telefono: vetro semplice, senza il passaggio di rifrazione che raddoppia il lavoro della scheda grafica
            <meshPhysicalMaterial color="#ffffff" transparent opacity={0.24} roughness={0.06} metalness={0} envMapIntensity={1.3} depthWrite={false} />
          ) : (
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
          )}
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
        <mesh geometry={capGeo} position={[0, GLASS_H - 0.005, 0]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial map={wood} bumpMap={lite ? undefined : wood} bumpScale={0.12} roughness={0.72} metalness={0} />
        </mesh>
      </group>
    </group>
  );
}

export default function BottleCanvas({ state, labels, colors, still = false }: { state: HeroState; labels: string[]; colors: string[]; still?: boolean }) {
  // versione leggera per telefoni e tablet: meno pixel, texture piccole, vetro semplice
  const [lite] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 820px), (pointer: coarse)").matches);
  return (
    <Canvas flat dpr={lite ? [1, 1.5] : [1, 2]} camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 0.1, far: 40 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: still, powerPreference: "high-performance" }}>
      <ambientLight intensity={0.55} />
      <directionalLight position={[2.5, 3, 4]} intensity={1.5} />
      <directionalLight position={[-3, 1.5, 2]} intensity={0.5} />
      <Suspense fallback={null}>
        <Bottle state={state} labels={labels} colors={colors} still={still} lite={lite} />
        <Environment resolution={lite ? 128 : 256} frames={1}>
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
