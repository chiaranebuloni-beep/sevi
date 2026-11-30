"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { products } from "@/data/products";
import { line, reveal, type HeroState } from "@/lib/hero";
import type { Art } from "@/lib/art";
import Doodle from "./Doodle";
import { useCart, useI18n } from "./Providers";
import { useDesktop } from "@/lib/useDesktop";

import mDots from "@/art/m-dots.json";
import mChev from "@/art/m-chev.json";
import mBars from "@/art/m-bars.json";
import mGrass from "@/art/m-grass.json";
import zMascot from "@/art/z-mascot.json";
import zBoat2 from "@/art/z-boat2.json";
import zZig from "@/art/z-zig.json";
import zLeaf from "@/art/z-leaf.json";
import zEss from "@/art/z-ess.json";
import zOrange from "@/art/z-orange.json";
import sTown from "@/art/s-town.json";
import sWave from "@/art/s-wave.json";
import sZig from "@/art/s-zig.json";
import sFish from "@/art/s-fish.json";
import sMascot from "@/art/s-mascot.json";
import aDots from "@/art/a-dots.json";
import aChev from "@/art/a-chev.json";
import aBlob from "@/art/a-blob.json";
import aMascot from "@/art/a-mascot.json";

const BottleCanvas = dynamic(() => import("./BottleCanvas"), { ssr: false });

/** Disegni attorno alla bottiglia. Posizioni in % dello schermo, w in "unità" (vw su desktop). */
type D = { art: Art; x: number; y: number; w: number; depth: number; rot?: number; front?: boolean; ink?: string; m?: boolean };
// Regola: pochi disegni per isola e tutti sotto il titolo (y >= 38), mai sopra la scritta.
const SETS: D[][] = [
  // MYKONOS
  [
    { art: mChev, x: 4, y: 47, w: 15, depth: 22, m: true },
    { art: mBars, x: 25, y: 49, w: 7, depth: 12 },
    { art: mDots, x: 85, y: 46, w: 9, depth: 14 },
    { art: mGrass, x: 62, y: 71, w: 4, depth: 30, front: true },
    { art: zMascot, x: 72, y: 45, w: 7.5, depth: 46, rot: 5, front: true, m: true },
  ],
  // ZANTE
  [
    { art: zZig, x: 5, y: 46, w: 10, depth: 20, m: true },
    { art: zOrange, x: 25, y: 49, w: 6, depth: 10 },
    { art: zEss, x: 72, y: 50, w: 12, depth: 14, m: true },
    { art: zLeaf, x: 89, y: 46, w: 4, depth: 28, rot: 10, front: true },
    { art: zBoat2, x: 63, y: 66, w: 5.5, depth: 38, rot: 4, front: true },
  ],
  // SANTORINI
  [
    { art: sZig, x: 85, y: 47, w: 9.5, depth: 12 },
    { art: sWave, x: 67, y: 56, w: 19, depth: 18, m: true },
    { art: sTown, x: 3, y: 47, w: 22, depth: 16, front: true },
    { art: sFish, x: 62, y: 74, w: 5.5, depth: 40, front: true },
    { art: sMascot, x: 74, y: 45, w: 6, depth: 44, rot: 4, front: true, m: true },
  ],
  // CHIOS
  [
    { art: aBlob, x: 3, y: 48, w: 16, depth: 16, m: true },
    { art: aDots, x: 24, y: 47, w: 7, depth: 14 },
    { art: aChev, x: 65, y: 48, w: 4.5, depth: 20, m: true },
    { art: aMascot, x: 30, y: 59, w: 5.5, depth: 40, rot: -4, front: true },
  ],
];

/** Poligono sotto (o sopra) la linea d'onda, usato come ritaglio dei livelli. */
function wave(L: number, phase: number, above = false) {
  const pts: string[] = [];
  const base = (1 - L) * 100;
  for (let x = 0; x <= 100; x += 4) {
    const y = base + 2.4 * Math.sin((x / 100) * Math.PI * 5 + phase);
    pts.push(`${x}% ${y.toFixed(2)}%`);
  }
  return `polygon(${pts.join(",")},${above ? "100% 0%,0% 0%" : "100% 100%,0% 100%"})`;
}

export default function Hero() {
  const { t, lang } = useI18n();
  const cart = useCart();
  const root = useRef<HTMLElement>(null);
  const state = useRef<HeroState>({ p: 0, px: 0, py: 0, intro: 0 }).current;
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<boolean[]>([true]);
  const [entered, setEntered] = useState(false);
  const desk = useDesktop();
  const n = products.length;

  // l'ingresso parte quando la verifica età è superata
  useEffect(() => {
    const go = () => {
      setEntered(true);
      state.intro = 1;
    };
    if (document.documentElement.dataset.entered === "1") go();
    window.addEventListener("sevi:enter", go);
    return () => window.removeEventListener("sevi:enter", go);
  }, [state]);

  useEffect(() => {
    if (!desk) return; // su telefono c'è HeroMobile, niente sezione fissata
    const el = root.current!;
    gsap.registerPlugin(ScrollTrigger);
    const backs = el.querySelectorAll<HTMLElement>(".hero-back");
    const fronts = el.querySelectorAll<HTMLElement>(".hero-front");
    let cur = 0;
    const apply = () => {
      for (let k = 0; k < n; k++) {
        const own = k > 0 ? wave(line(reveal(state.p, k)), state.p * 5 + k) : "none";
        if (k > 0) backs[k].style.clipPath = own;
        // i testi in primo piano spariscono sopra l'onda dell'isola successiva
        const next = k < n - 1 ? reveal(state.p, k + 1) : 0;
        fronts[k].style.clipPath = next > 0 ? wave(line(next), state.p * 5 + k + 1, true) : own;
      }
      const a = Math.min(n - 1, Math.max(0, Math.round(state.p)));
      if (a !== cur) {
        cur = a;
        setActive(a);
        setSeen((v) => {
          if (v[a]) return v;
          const c = [...v];
          c[a] = true;
          return c;
        });
      }
    };
    apply();
    // su telefono la barra del browser cambia l'altezza dello schermo mentre si scorre: senza questo la sezione saltava
    ScrollTrigger.config({ ignoreMobileResize: true });
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: () => "+=" + window.innerHeight * (n - 1) * 1.25,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      refreshPriority: 10,
      onUpdate: (self) => {
        state.p = self.progress * (n - 1);
        apply();
      },
    });
    // Questa sezione fissata nasce un attimo dopo le altre animazioni legate allo scroll (aspetta di sapere
    // se è un computer). Senza riordino e ricalcolo, quelle sotto partivano mentre si era ancora tra le isole.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    const stage = el.querySelector<HTMLElement>(".hero-stage")!;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      state.px = (e.clientX / window.innerWidth) * 2 - 1;
      state.py = (e.clientY / window.innerHeight) * 2 - 1;
      stage.style.setProperty("--px", state.px.toFixed(3));
      stage.style.setProperty("--py", state.py.toFixed(3));
    };
    window.addEventListener("pointermove", move);
    return () => {
      st.kill();
      window.removeEventListener("pointermove", move);
    };
  }, [n, state, desk]);

  return (
    <>
    <HeroMobile />
    <section className={`hero ${entered ? "is-in" : ""}`} ref={root}>
      <div className="hero-stage">
        {products.map((p, i) => (
          <div key={p.slug} className={`hero-layer hero-back ${seen[i] ? "is-active" : ""}`} style={{ background: p.bg, color: p.fg }}>
            {SETS[i].filter((d) => !d.front).map((d, j) => (
              <Item key={j} d={d} j={j} />
            ))}
            <div className="hero-word display" aria-hidden={active !== i} style={{ "--len": p.island.length } as CSSProperties}>
              {p.island.split("").map((ch, j) => (
                <span key={j} style={{ "--j": j } as CSSProperties}>
                  <span className="ch">{ch}</span>
                </span>
              ))}
            </div>
            {SETS[i].filter((d) => d.front).map((d, j) => (
              <Item key={j} d={d} j={j + 4} />
            ))}
            {p.slug === "chios" && <img className="hero-tree" src="/art/albero.svg" alt="" />}
          </div>
        ))}

        <div className="hero-canvas">
          {/* solo su computer, e già pronto dietro la verifica età: così all'ingresso la bottiglia sale subito, senza pause */}
          {desk && <BottleCanvas state={state} labels={products.map((p) => p.label + ".webp")} colors={products.map((p) => p.bg)} />}
        </div>

        {products.map((p, i) => (
          <div key={p.slug} className={`hero-layer hero-front ${seen[i] ? "is-active" : ""}`} style={{ color: p.fg, "--accent": p.accent, "--bg": p.bg, "--fg": p.fg } as CSSProperties}>
            <div className="hero-info">
              <p className="hero-kicker mono">{t.hero.kicker}</p>
              <h2 className="hero-kind display">{p.kind}</h2>
              <p className="hero-tag">{t.products[p.slug].tagline}</p>
              <span className="mono hero-meta">
                {p.abv} vol · {p.size}
              </span>
            </div>
            <div className="hero-buy">
              <span className="mono hero-idx">
                0{i + 1} / 0{n}
              </span>
              <div className="hero-price">
                <s>€{p.compareAt}</s>
                <b className="display">€{p.price}</b>
              </div>
              <button className="btn" onClick={() => cart.add(p.slug)}>
                {t.hero.add}
              </button>
              <Link className="link mono" href={`/${lang}/shop/${p.slug}`}>
                {t.hero.discover} →
              </Link>
            </div>
          </div>
        ))}

        <div className="hero-scroll mono" style={{ color: products[active].fg }}>
          <span>{t.hero.scroll}</span>
          <svg viewBox="0 0 60 14" aria-hidden="true">
            <path d="M2 7c7-8 12 8 19 0s12 8 19 0 12 8 18 0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </section>
    </>
  );
}

/** Apertura per telefono: una scheda per isola, da sfogliare col dito o con le frecce. Niente 3D né animazioni.
 *  Dietro la bottiglia (fotografia del modello 3D, public/bottles) c'è la sua etichetta distesa, con i disegni di Bsimo:
 *  la bottiglia sta esattamente sopra la scritta SEVI dell'etichetta, così la scritta si legge una volta sola. */
function HeroMobile() {
  const { t, lang } = useI18n();
  const cart = useCart();
  const row = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const n = products.length;
  useEffect(() => {
    const el = row.current!;
    const on = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);
  const go = (k: number) => row.current?.scrollTo({ left: k * row.current.clientWidth, behavior: "smooth" });
  const cur = products[Math.min(n - 1, Math.max(0, i))];
  return (
    <section className="hero-m" style={{ background: cur.bg, color: cur.fg }}>
      <div className="hm-row" ref={row}>
        {products.map((p, k) => (
          <article key={p.slug} className={`hm-slide ${p.fg === "#ffffff" ? "" : "is-light"}`} style={{ background: p.bg, color: p.fg, "--bg": p.bg, "--fg": p.fg } as CSSProperties}>
            <h2 className="display hm-word" style={{ "--len": p.island.length } as CSSProperties}>
              {p.island}
            </h2>
            <Link href={`/${lang}/shop/${p.slug}`} className="hm-stage" aria-label={`${p.island}, ${p.kind}`}>
              <span className="hm-mural" style={{ backgroundImage: `url(${p.mural})` }} />
              <img className="hm-bottle" src={`/bottles/${p.slug}.webp`} alt="" />
            </Link>
            <div className="hm-info">
              <div>
                <h3 className="display hm-kind">{p.kind}</h3>
                <p className="mono">
                  {p.abv} vol · {p.size}
                </p>
              </div>
              <div className="hero-price">
                <s>€{p.compareAt}</s>
                <b className="display">€{p.price}</b>
              </div>
            </div>
            <div className="hm-buy">
              <button className="btn" onClick={() => cart.add(p.slug)}>
                {t.shop.add}
              </button>
              <button className="hm-arrow" onClick={() => go(k - 1)} disabled={k === 0} aria-label={t.nav.prev}>←</button>
              <button className="hm-arrow" onClick={() => go(k + 1)} disabled={k === n - 1} aria-label={t.nav.next}>→</button>
            </div>
          </article>
        ))}
      </div>
      <span className="hm-dots" aria-hidden="true">
        {products.map((p, k) => (
          <i key={p.slug} className={k === i ? "on" : ""} />
        ))}
      </span>
    </section>
  );
}

function Item({ d, j }: { d: D; j: number }) {
  return (
    <div
      className={`hero-doodle ${d.m ? "" : "hide-m"}`}
      style={{ left: `${d.x}%`, top: `${d.y}%`, "--w": d.w, "--depth": d.depth, "--rot": `${d.rot ?? 0}deg`, "--n": j } as CSSProperties}
    >
      <Doodle art={d.art} ink={d.ink} />
    </div>
  );
}
