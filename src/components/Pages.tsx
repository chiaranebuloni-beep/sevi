"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { priceOf, products, sizeLabel, type Product, type Size } from "@/data/products";
import type { HeroState } from "@/lib/hero";
import Doodle from "./Doodle";
import { BottlesIcon, GlassIcon, StillIcon } from "./Icons";
import { Footer, Lines, ProductCard, WHALE } from "./Sections";
import { useDesktop } from "@/lib/useDesktop";
import { useCart, useI18n } from "./Providers";

import zMascot from "@/art/z-mascot.json";
import zBoat from "@/art/z-boat.json";
import zZig from "@/art/z-zig.json";
import aChev from "@/art/a-chev.json";
import mDots from "@/art/m-dots.json";
import sCloud1 from "@/art/s-cloud1.json";
import sZig from "@/art/s-zig.json";
import sWave from "@/art/s-wave.json";
import sPinkDots from "@/art/s-pinkdots.json";
import sSun from "@/art/s-sun.json";
import sFish from "@/art/s-fish.json";
import zSig from "@/art/z-sig.json";
import wLogo from "@/art/w-logo.json";
import wWhale from "@/art/w-whale.json";
import mGrass from "@/art/m-grass.json";
import zBoat2 from "@/art/z-boat2.json";
import aMascot from "@/art/a-mascot.json";

const BottleCanvas = dynamic(() => import("./BottleCanvas"), { ssr: false });

/** Un disegno dell'etichetta per riconoscere ogni bottiglia nella carta dei locali (Chios usa l'albero di mastiha). */
const MARKS = { mykonos: mGrass, zante: zBoat2, santorini: sFish } as const;

/** Mignon da 5 cl: foto dello shop attuale (hanno già le etichette nuove). */
function MiniCard({ p, i }: { p: Product; i: number }) {
  const { t, lang } = useI18n();
  const cart = useCart();
  return (
    <article className="mini-card" data-reveal style={{ "--i": i } as CSSProperties}>
      <Link href={`/${lang}/shop/${p.slug}#5cl`} className="mini-art" aria-label={`${p.island} 5 cl`}>
        <img src={p.mini.img} alt={`Sevi ${p.island}, ${p.kind}, 5 cl`} loading="lazy" />
      </Link>
      <div className="mini-body">
        <h3 className="display">{p.island}</h3>
        <p className="mono">
          {p.kind} · 5 cl
        </p>
        <div className="st-buy">
          <b className="display">€{p.mini.price}</b>
          <button className="btn btn-dark btn-small" onClick={() => cart.add(p.slug, "5")}>
            {t.shop.add}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================ SHOP */
/** Disegni dei tre riquadri in fondo allo shop: barca (spedizioni), alambicco (piccoli lotti), bottiglia e mignon. */
function NoteIcon({ i }: { i: number }) {
  if (i === 0) return <Doodle art={zBoat} />;
  if (i === 1) return <StillIcon />;
  return <BottlesIcon />;
}

export function ShopPage() {
  const { t } = useI18n();
  return (
    <main>
      <section className="ph ph-cream">
        <p className="eyebrow mono" data-reveal>{t.shopPage.eyebrow}</p>
        <h1 className="display ph-title">
          <Lines lines={t.shopPage.title} />
        </h1>
        <p className="ph-text" data-reveal>{t.shopPage.text}</p>
        <Doodle art={mDots} className="ph-d ph-d1" />
        <Doodle art={zBoat} className="ph-d ph-d2" />
      </section>
      <section className="shop-list">
        <h2 className="display shop-h" data-reveal>{t.shopPage.big}</h2>
        <div className="st-grid st-grid-2">
          {products.map((p, i) => (
            <ProductCard key={p.slug} p={p} i={i % 2} bottle />
          ))}
        </div>
        {/* fascia blu: le foto delle mignon hanno il fondo bianco, sull'avorio non piacevano */}
        <div className="shop-minis">
          <div className="shop-mini-head">
            <h2 className="display shop-h" data-reveal>{t.shopPage.mini}</h2>
            <p data-reveal>{t.shopPage.miniText}</p>
          </div>
          <div className="mini-grid">
            {products.map((p, i) => (
              <MiniCard key={p.slug} p={p} i={i} />
            ))}
          </div>
        </div>

        <ul className="shop-notes">
          {t.shopPage.notes.map((n, i) => (
            <li key={i} data-reveal style={{ "--i": i } as CSSProperties}>
              <div className="shop-ico" aria-hidden="true">
                <NoteIcon i={i} />
              </div>
              <b className="display">{n.t}</b>
              <span>{n.d}</span>
            </li>
          ))}
        </ul>
      </section>
      <Footer />
    </main>
  );
}

/* ============================================================ SCHEDA PRODOTTO */
export function ProductPage({ slug }: { slug: Product["slug"] }) {
  const { t, lang } = useI18n();
  const cart = useCart();
  const p = products.find((x) => x.slug === slug)!;
  const d = t.product.details[slug];
  const state = useRef<HeroState>({ p: 0, px: 0, py: 0, intro: 0, auto: 0.22 }).current;
  const [entered, setEntered] = useState(false);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<Size>("50");
  const desk = useDesktop();

  useEffect(() => {
    if (window.location.hash === "#5cl") setSize("5");
    const go = () => {
      setEntered(true);
      state.intro = 1;
    };
    if (document.documentElement.dataset.entered === "1") go();
    window.addEventListener("sevi:enter", go);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      state.px = (e.clientX / window.innerWidth) * 2 - 1;
      state.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("sevi:enter", go);
      window.removeEventListener("pointermove", move);
    };
  }, [state]);

  const add = () => cart.add(p.slug, size, qty);
  const specs = [
    [t.product.type, p.kind],
    [t.product.abv, `${p.abv} vol`],
    [t.product.size, "50 cl · 5 cl"],
    [t.product.made, t.product.madeV],
    [t.product.label, t.product.labelV],
    [t.product.cap, t.product.capV],
  ];

  return (
    <main
      className={`pd ${p.fg === "#ffffff" ? "" : "is-light"}`}
      style={
        {
          "--bg": p.bg,
          "--fg": p.fg,
          "--accent": p.accent,
          // un solo colore oltre a quello principale: il primo della tavolozza dell'etichetta
          "--p1": p.pal[0][0],
          "--p1f": p.pal[0][1],
        } as CSSProperties
      }
    >
      <section className={`pd-hero ${entered ? "is-in" : ""}`}>
        <div className="pd-word display" aria-hidden="true" style={{ "--len": p.island.length } as CSSProperties}>
          {p.island.split("").map((ch, j) => (
            <span key={j}>
              <span className="ch" style={{ "--j": j } as CSSProperties}>
                {ch}
              </span>
            </span>
          ))}
        </div>
        <div className="pd-canvas">
          {desk && <BottleCanvas state={state} labels={[p.label + ".webp"]} colors={[p.bg]} />}
        </div>
        {/* telefono: fotografia del modello 3D al posto del 3D dal vivo */}
        <img className="pd-bottle-m" src={`/bottles/${p.slug}.webp`} alt={`Sevi ${p.island}, ${p.kind}`} />
        <figure className={`pd-mini ${size === "5" ? "is-on" : ""}`} aria-hidden={size !== "5"}>
          <img src={p.mini.img} alt="" loading="lazy" />
          <figcaption className="mono">{t.product.miniNote}</figcaption>
        </figure>
        <div className="pd-info">
          <Link className="mono pd-back" href={`/${lang}/shop`}>
            ← {t.product.back}
          </Link>
          <h1 className="display pd-kind">
            <small className="mono">Sevi {p.island}</small>
            {p.kind}
          </h1>
          <p className="pd-tag">{t.products[slug].tagline}</p>
          <p className="mono">
            {p.abv} vol · {sizeLabel(size)}
          </p>
          <div className="pd-size mono" role="group" aria-label={t.product.size}>
            {(["50", "5"] as Size[]).map((s) => (
              <button key={s} className={size === s ? "on" : ""} aria-pressed={size === s} onClick={() => setSize(s)}>
                {sizeLabel(s)}
              </button>
            ))}
          </div>
          <div className="pd-buy">
            <div className="hero-price">
              {size === "50" && <s>€{p.compareAt}</s>}
              <b className="display">€{priceOf(p, size)}</b>
            </div>
            <div className="pd-qty mono" aria-label={t.product.qty}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="-">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty + 1)} aria-label="+">+</button>
            </div>
            <button className="btn" onClick={add}>
              {t.hero.add}
            </button>
          </div>
        </div>
      </section>

      <section className="pd-story">
        <div className="pd-box pd-box-poem" data-reveal>
          <p className="mono">{t.product.fromLabel}</p>
          <p className="pd-poem display">{d.poem}</p>
        </div>
        <div className="pd-side">
          <div className="pd-box pd-box-desc" data-reveal>
            <p className="mono">Sevi {p.island}</p>
            <p className="pd-desc">{d.desc}</p>
          </div>
          <dl className="pd-specs">
            {specs.map(([k, v], i) => (
              <div className="pd-box" key={k} data-reveal style={{ "--i": i } as CSSProperties}>
                <dt className="mono">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {d.botanicals.length > 0 && (
        <section className="pd-bot">
          <h2 className="display">
            <Lines lines={[d.botanicals.length === 1 ? t.product.botanical1 : t.product.botanicals]} />
          </h2>
          <ul>
            {d.botanicals.map((b, i) => (
              <li key={i} className={b === "?" ? "is-secret" : ""} data-reveal style={{ "--i": i } as CSSProperties}>
                <span className="mono">0{i + 1}</span>
                <b className="display">{b}</b>
              </li>
            ))}
          </ul>
          {d.botanicals.includes("?") && <p className="pd-secret" data-reveal>{t.product.secret}</p>}
        </section>
      )}

      {(d.taste.length > 0 || d.serve.length > 0) && (
        <section className="pd-taste">
          {d.taste.length > 0 && (
            <ul className="pd-notes">
              {d.taste.map((v, i) => (
                <li key={i} data-reveal style={{ "--i": i } as CSSProperties}>
                  <span className="mono">{t.product.taste[i]}</span>
                  <b>{v}</b>
                </li>
              ))}
            </ul>
          )}
          {d.serve.length > 0 && (
            <div className="pd-serve" data-reveal>
              <p className="mono">{t.product.serve}</p>
              <h3 className="display">{d.serveName}</h3>
              <ul>
                {d.serve.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
              <Doodle art={sSun} className="pd-serve-sun" />
            </div>
          )}
        </section>
      )}

      <section className="pd-mural" aria-hidden="true" style={{ backgroundImage: `url(${p.mural})` }} />

      <section className="strip pd-others">
        <div className="st-head">
          <h2 className="display">
            <Lines lines={t.product.others} />
          </h2>
        </div>
        <div className="st-grid st-grid-3">
          {products
            .filter((x) => x.slug !== slug)
            .map((x, i) => (
              <ProductCard key={x.slug} p={x} i={i} />
            ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}

/* ============================================================ CHI SIAMO */
export function AboutPage() {
  const { t, lang } = useI18n();
  const colors = ["#44b8db", "#e7287a", "#1d1d1b"];
  return (
    <main>
      <section className="ph ph-blue">
        <p className="eyebrow mono" data-reveal>{t.about.eyebrow}</p>
        {/* titolo e mascotte insieme: da telefono l'omino sta di fianco al titolo, su computer più a destra */}
        <div className="ab-head">
          <h1 className="display ph-title ab-acro lines" data-reveal>
            {t.about.title.map((w, i) => (
              <span className="line-mask" key={i}>
                <span className="line-in" style={{ "--i": i } as CSSProperties}>
                  <b>{w[0]}</b>
                  {w.slice(1)}
                </span>
              </span>
            ))}
          </h1>
          <Doodle art={zMascot} className="ph-d ph-d3 ab-mascot" />
        </div>
        <p className="ph-text ab-intro" data-reveal>{t.about.intro}</p>
        <Doodle art={sCloud1} className="ph-d ph-d1 ab-cloud" />
      </section>

      <section className="ab-story">
        <figure className="ab-photo" data-reveal>
          <img src="/photos/4.webp" alt="" loading="lazy" />
        </figure>
        {/* il testo è giustificato e largo esattamente quanto il titolo */}
        <div className="ab-copy">
          <h2 className="display">
            <Lines lines={t.about.storyTitle} />
          </h2>
          {t.about.story.map((s, i) => (
            <p key={i} data-reveal style={{ "--i": i } as CSSProperties}>
              {s}
            </p>
          ))}
        </div>
      </section>

      <section className="ab-pillars">
        {t.about.pillars.map((x, i) => (
          <article key={i} data-reveal style={{ "--i": i, background: colors[i] } as CSSProperties}>
            <span className="mono">0{i + 1}</span>
            {/* un disegno per pilastro: alambicco, bicchiere, omino di Bsimo */}
            <div className="ab-ico" aria-hidden="true">
              {i === 0 ? <StillIcon /> : i === 1 ? <GlassIcon /> : <Doodle art={aMascot} tint="#fff" />}
            </div>
            <h3 className="display">{x.t}</h3>
            <p>{x.d}</p>
          </article>
        ))}
      </section>

      <section className="ab-bottle">
        <div className="ab-bottle-head">
          <h2 className="display">
            <Lines lines={t.about.bottleTitle} />
          </h2>
          <Doodle art={zSig} className="ab-sig" />
        </div>
        <div className="ab-bottle-grid">
          <figure className="ab-photo" data-reveal>
            <img src="/photos/7.webp" alt="" loading="lazy" />
          </figure>
          <ul>
            {t.about.bottle.map((x, i) => (
              <li key={i} data-reveal style={{ "--i": i } as CSSProperties}>
                <b className="display">{x.t}</b>
                <span>{x.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-horeca">
        <h2 className="display">
          <Lines lines={t.about.horecaTitle} />
        </h2>
        <p data-reveal>{t.about.horeca}</p>
        <Link className="btn btn-light" href={`/${lang}/locali`} data-reveal>
          {t.about.horecaCta}
        </Link>
        <Doodle art={aChev} className="ab-chev" />
      </section>
      <Footer />
    </main>
  );
}

/* ============================================================ JOURNAL */
/** Un colore per ogni tipo di articolo del Journal. Un tipo nuovo, non in elenco, esce nero. */
const POST_COLORS: Record<string, string> = { News: "#1c6ab0", Evento: "#e7287a", Pillole: "#228f9b", Ricorrenza: "#1d1d1b" };

export function JournalPage() {
  const { t } = useI18n();
  // il primo articolo sta in evidenza nella testata, gli altri in elenco
  const [top, ...rest] = t.journal.posts;
  return (
    <main>
      {/* testata blu: testo a sinistra, a destra l'articolo più recente (la testata con il solo testo era vuota) */}
      <section className="ph ph-blue jr-hero">
        <div>
          <p className="eyebrow mono" data-reveal>{t.journal.eyebrow}</p>
          <h1 className="display ph-title">
            <Lines lines={t.journal.title} />
          </h1>
          <p className="ph-text" data-reveal>{t.journal.text}</p>
        </div>
        <a className="jr-feat" href={top.u} target="_blank" rel="noreferrer" data-reveal>
          <img src="/photos/3.webp" alt="" />
          <span className="jr-feat-body">
            <span className="jr-tag display" style={{ background: POST_COLORS[top.c] ?? "#1d1d1b" }}>
              {top.c}
            </span>
            <b className="display">{top.t}</b>
            <span className="mono">{t.journal.read} →</span>
          </span>
        </a>
        <Doodle art={zZig} className="ph-d ph-d1 jr-zig" tint="#e7287a" />
      </section>
      <section className="jr-list">
        {rest.map((a, i) => (
          <a className="jr-row" key={i} href={a.u} target="_blank" rel="noreferrer" data-reveal>
            <span className="mono jr-n">0{i + 1}</span>
            <span className="jr-c display" style={{ background: POST_COLORS[a.c] ?? "#1d1d1b" }}>
              {a.c}
            </span>
            <span className="jr-t">
              <b className="display">{a.t}</b>
              <span>{a.d}</span>
            </span>
            <span className="mono jr-go">{t.journal.read} →</span>
          </a>
        ))}
      </section>
      <Footer />
    </main>
  );
}

/* ============================================================ CONTATTI */
export function ContactPage() {
  const { t, lang } = useI18n();
  const [type, setType] = useState(0);
  const [sent, setSent] = useState(false);
  return (
    <main>
      <section className="ph ph-ink">
        <p className="eyebrow mono" data-reveal>{t.contact.eyebrow}</p>
        <h1 className="display ph-title">
          <Lines lines={t.contact.title} />
        </h1>
        <p className="ph-text" data-reveal>{t.contact.text}</p>
        {/* forme colorate dell'etichetta Santorini, a destra e sotto il titolo */}
        <Doodle art={sZig} className="ph-d ct-d1" />
        <Doodle art={sWave} className="ph-d ct-d2" />
        <Doodle art={sPinkDots} className="ph-d ct-d3" />
      </section>
      <section className="ct">
        <form
          className="ct-form ct-box"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <fieldset>
            <legend className="display">{t.contact.who}</legend>
            <div className="ct-types">
              {t.contact.types.map((x, i) => (
                <button type="button" key={i} className={type === i ? "on" : ""} aria-pressed={type === i} onClick={() => setType(i)}>
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            <span className="mono">{t.contact.name}</span>
            <input name="name" required autoComplete="name" />
          </label>
          {type > 0 && (
            <div className="ct-two">
              <label>
                <span className="mono">{t.contact.business}</span>
                <input name="business" required autoComplete="organization" />
              </label>
              <label>
                <span className="mono">{t.contact.city}</span>
                <input name="city" autoComplete="address-level2" />
              </label>
            </div>
          )}
          <div className="ct-two">
            <label>
              <span className="mono">{t.contact.email}</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              <span className="mono">{t.contact.phone}</span>
              <input name="phone" type="tel" autoComplete="tel" />
            </label>
          </div>
          <label>
            <span className="mono">{t.contact.message}</span>
            <textarea name="message" rows={4} required />
          </label>
          <label className="ct-consent">
            <input type="checkbox" required />
            <span>
              {t.contact.consent} <Link href={`/${lang}/privacy`}>{t.footer.privacy}</Link>
            </span>
          </label>
          <button className="btn btn-dark ct-send">{t.contact.send} →</button>
          {sent && <p className="ct-note">{t.contact.soon}</p>}
        </form>

        {/* contatti diretti: tessere con il solo bordo, senza colore (la versione a colori era troppo carica) */}
        <div className="ct-tiles">
          <a className="ct-tile" href="mailto:info@sevigin.it">
            <span className="mono">{t.contact.general}</span>
            <b>info@sevigin.it</b>
          </a>
          <a className="ct-tile" href="mailto:aleksander@sevigin.it">
            <span className="mono">{t.contact.sales}</span>
            <b>aleksander@sevigin.it</b>
          </a>
          <a className="ct-tile" href="mailto:amministrazione@sevigin.it">
            <span className="mono">{t.contact.admin}</span>
            <b>amministrazione@sevigin.it</b>
          </a>
          <a className="ct-tile" href="tel:+393406549068">
            <span className="mono">{t.contact.phoneL}</span>
            <b>+39 340 6549068</b>
          </a>
          <a className="ct-tile" href="https://www.instagram.com/sevi.spirits/" target="_blank" rel="noreferrer">
            <span className="mono">Instagram</span>
            <b>@sevi.spirits</b>
          </a>
          <div className="ct-tile">
            <span className="mono">{t.contact.address}</span>
            <b>A.M.G. S.r.l.s.<br />via Fontana 26<br />23885 Calco (LC)</b>
          </div>
          <div className="ct-tile ct-tile-wide">
            <b className="display">{t.contact.hello}</b>
            <Doodle art={zMascot} className="ct-mascot" />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

/* ============================================================ PER I LOCALI */
export function VenuesPage() {
  const { t, lang } = useI18n();
  const [sent, setSent] = useState(false);
  const v = t.venues;
  return (
    <main>
      <section className="ph ph-ink vn-hero">
        <p className="eyebrow mono" data-reveal>{v.eyebrow}</p>
        <h1 className="display ph-title">
          <Lines lines={v.title} />
        </h1>
        <p className="ph-text" data-reveal>{v.text}</p>
        <a className="btn btn-light vn-cta" href="#contatto" data-reveal>
          {v.cta}
        </a>
        {/* foto dai post (amici al tavolo): la testata con il solo testo sembrava vuota */}
        <figure className="vn-photo" data-reveal>
          <img src="/photos/8.webp" alt="" />
        </figure>
      </section>

      {/* un solo listino, impaginato come la carta di un cocktail bar: le card delle bottiglie e la sezione Whale
          ripetevano la home e lo shop */}
      <section className="vn-carta">
        <h2 className="display">
          <Lines lines={v.carta} />
        </h2>
        <div className="vn-lists">
          <div className="vn-list vn-sevi" data-reveal>
            <div className="vn-list-head">
              <h3 className="display">{v.lineTitle}</h3>
              <span className="mono">50 cl</span>
            </div>
            <ul>
              {products.map((p) => (
                <li key={p.slug}>
                  <Link href={`/${lang}/shop/${p.slug}`} aria-label={`${v.line[p.slug].t}, ${p.abv} vol. ${v.sheet}`}>
                    <span className="vn-mark" style={{ background: p.bg }} aria-hidden="true">
                      {p.slug === "chios" ? <img src="/art/albero.svg" alt="" loading="lazy" /> : <Doodle art={MARKS[p.slug as keyof typeof MARKS]} />}
                    </span>
                    <span className="vn-item">
                      <b className="display">{v.line[p.slug].t}</b>
                      <span>{v.line[p.slug].d}</span>
                    </span>
                    <span className="vn-abv display">{p.abv}</span>
                    <i aria-hidden="true">→</i>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="vn-list vn-whale" data-reveal style={{ "--i": 1 } as CSSProperties}>
            <div className="vn-list-head">
              <h3 aria-label="Whale">
                <svg viewBox={`0 0 ${wLogo.w} ${wLogo.h}`} aria-hidden="true">
                  {wLogo.paths.map((x, i) => (
                    <path key={i} d={x.d} fill="currentColor" />
                  ))}
                </svg>
              </h3>
              <span className="mono">1 L</span>
            </div>
            <p className="vn-soon mono">{t.whale.eyebrow}</p>
            <p className="vn-whale-text">{t.whale.text}</p>
            <ul>
              {WHALE.map((w) => (
                <li key={w.k}>
                  <i style={{ background: w.bg }} aria-hidden="true" />
                  <b className="display">{w.n}</b>
                  <span className="vn-abv display">{w.v}</span>
                </li>
              ))}
            </ul>
            <Doodle art={wWhale} tint="#fff" className="vn-whale-art" />
          </div>
        </div>
      </section>

      <section className="vn-why">
        {v.why.map((x, i) => (
          <div key={i} data-reveal style={{ "--i": i } as CSSProperties}>
            <span className="mono">0{i + 1}</span>
            <b className="display">{x.t}</b>
            <p>{x.d}</p>
          </div>
        ))}
      </section>

      <section className="vn-form" id="contatto">
        <div className="vn-form-side">
          <h2 className="display">
            <Lines lines={v.formTitle} />
          </h2>
          <p className="vn-form-text" data-reveal>{v.formText}</p>
          {/* contatti diretti a riquadri, come nella pagina Contatti: la lista semplice era "troppo basic" */}
          <div className="ct-tiles vn-tiles">
            <div className="ct-tile ct-tile-wide" data-reveal>
              <b className="display">{v.direct}</b>
              <Doodle art={zMascot} className="ct-mascot" />
            </div>
            <a className="ct-tile" href="mailto:aleksander@sevigin.it" data-reveal>
              <span className="mono">{t.contact.email}</span>
              <b>aleksander@sevigin.it</b>
            </a>
            <a className="ct-tile" href="tel:+393406549068" data-reveal>
              <span className="mono">{t.contact.phoneL}</span>
              <b>+39 340 6549068</b>
            </a>
          </div>
        </div>
        <form
          className="ct-form ct-box"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <div className="ct-two">
            <label>
              <span className="mono">{v.venue}</span>
              <input name="venue" required autoComplete="organization" />
            </label>
            <label>
              <span className="mono">{t.contact.city}</span>
              <input name="city" required autoComplete="address-level2" />
            </label>
          </div>
          <label>
            <span className="mono">{v.type}</span>
            <select name="type" required defaultValue="">
              <option value="" disabled>
                {v.choose}
              </option>
              {v.types.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="mono">{t.contact.name}</span>
            <input name="name" required autoComplete="name" />
          </label>
          <div className="ct-two">
            <label>
              <span className="mono">{t.contact.email}</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label>
              <span className="mono">{v.phone}</span>
              <input name="phone" type="tel" required autoComplete="tel" />
            </label>
          </div>
          <label className="ct-consent">
            <input type="checkbox" required />
            <span>
              {t.contact.consent} <Link href={`/${lang}/privacy`}>{t.footer.privacy}</Link>
            </span>
          </label>
          <button className="btn btn-dark ct-send">{v.send} →</button>
          {sent && <p className="ct-note">{v.soon}</p>}
        </form>
      </section>
      <Footer />
    </main>
  );
}
