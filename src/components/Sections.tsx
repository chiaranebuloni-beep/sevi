"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { products, type Product } from "@/data/products";
import Doodle, { Sea } from "./Doodle";
import { useCart, useI18n } from "./Providers";

import zMascot from "@/art/z-mascot.json";
import zBoat from "@/art/z-boat.json";
import zSig from "@/art/z-sig.json";
import aChev from "@/art/a-chev.json";
import aDots from "@/art/a-dots.json";
import sCloud3 from "@/art/s-cloud3.json";
import sSun from "@/art/s-sun.json";
import sTown from "@/art/s-town.json";
import sFish from "@/art/s-fish.json";
import mDots from "@/art/m-dots.json";
import zZig from "@/art/z-zig.json";
import wLogo from "@/art/w-logo.json";
import wWhale from "@/art/w-whale.json";
import wWhaleV from "@/art/w-whale-v.json";
import wWhaleR from "@/art/w-whale-r.json";
import wWhaleH from "@/art/w-whale-h.json";
import wTeal from "@/art/w-teal.json";
import wGrey from "@/art/w-grey.json";
import wStripes from "@/art/w-stripes.json";
import wDots from "@/art/w-dots.json";
import type { Art } from "@/lib/art";

/** Titolo a righe. `hi` = parole da evidenziare con un altro colore (classe `.hi`). */
export function Lines({ lines, className = "", hi }: { lines: string[]; className?: string; hi?: string[] }) {
  const mark = (l: string) => {
    if (!hi?.length) return l;
    const re = new RegExp(`(${hi.join("|")})`);
    return l.split(re).map((part, k) => (hi.includes(part) ? <span className="hi" key={k}>{part}</span> : part));
  };
  return (
    <span className={`lines ${className}`} data-reveal>
      {lines.map((l, i) => (
        <span className="line-mask" key={i}>
          <span className="line-in" style={{ "--i": i } as CSSProperties}>
            {mark(l)}
          </span>
        </span>
      ))}
    </span>
  );
}

/* ---------- Manifesto ---------- */
export function Manifesto() {
  const { t, lang } = useI18n();
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    // mascotte e mare fermi, su richiesta: qui non si muove niente
    void el;
  }, []);
  return (
    <section className="manifesto" ref={root}>
      <Doodle art={aChev} className="mf-chev" />
      <Doodle art={mDots} className="mf-dots" />
      <div className="mf-grid">
        <div>
          <p className="eyebrow mono" data-reveal>{t.manifesto.eyebrow}</p>
          <h2 className="display mf-title">
            <Lines lines={t.manifesto.title} hi={["ITALIA", "GRECIA", "ITALY", "GREECE"]} />
          </h2>
        </div>
        <div className="mf-side">
          <p className="mf-text" data-reveal>{t.manifesto.text}</p>
          <ul className="mf-stats">
            {t.manifesto.stats.map((s, i) => (
              <li key={i} data-reveal style={{ "--i": i } as CSSProperties}>
                <b className="display">{s.n}</b>
                <span>{s.l}</span>
              </li>
            ))}
          </ul>
          <Link className="btn btn-blue" href={`/${lang}/chi-siamo`} data-reveal>
            {t.manifesto.cta}
          </Link>
        </div>
      </div>
      <div className="mf-shore" aria-hidden="true">
        <div className="mf-walker">
          <Doodle art={zMascot} />
        </div>
        {/* un'unica onda piena che diventa lo sfondo blu della sezione successiva */}
        <svg className="mf-sea" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 C 60 0 120 0 180 60 S 300 120 360 60 S 480 0 540 60 S 660 120 720 60 S 840 0 900 60 S 1020 120 1080 60 S 1200 0 1260 60 S 1380 120 1440 60 V 121 H 0 Z" fill="#1c6ab0" />
        </svg>
      </div>
    </section>
  );
}

/** Frecce per scorrere una fila orizzontale: visibili solo su telefono. */
function Arrows({ target, label }: { target: React.RefObject<HTMLElement | null>; label: [string, string] }) {
  const go = (d: number) => target.current?.scrollBy({ left: d * target.current.clientWidth * 0.75, behavior: "smooth" });
  return (
    <div className="arrows">
      <button onClick={() => go(-1)} aria-label={label[0]}>←</button>
      <button onClick={() => go(1)} aria-label={label[1]}>→</button>
    </div>
  );
}

/* ---------- Galleria: fila di foto da sfogliare con le frecce ---------- */
// Prima scorreva in orizzontale mentre si scendeva nella pagina: allungava troppo la home, ora si sfoglia a mano.
const PHOTOS = [4, 8, 6, 2, 9, 7];
export function Vibe() {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);
  return (
    <section className="vibe">
      <div className="vb-head">
        <div className="vb-intro">
          <h2 className="display">
            <Lines lines={t.vibe.title} />
          </h2>
          <p data-reveal>{t.vibe.text}</p>
        </div>
        <Arrows target={trackRef} label={[t.nav.prev, t.nav.next]} />
      </div>
      <div className="vb-track" ref={trackRef}>
        {PHOTOS.map((n, i) => (
          <figure className="vb-card" key={n} style={{ "--r": `${[-2, 1.5, -1, 2, -1.5, 1][i]}deg` } as CSSProperties}>
            <div className="vb-photo">
              <img src={`/photos/${n}.webp`} alt="" loading="lazy" />
            </div>
            <figcaption className="display">{t.vibe.cards[i]}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- Murale ---------- */
export function Mural() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current!;
    const band = bandRef.current!;
    // movimento legato allo scroll solo su schermi grandi; su telefono si vede un'etichetta sola, ferma
    const mm = gsap.matchMedia();
    mm.add("(min-width: 821px)", () => {
      gsap.fromTo(band, { x: () => window.innerWidth * 0.12 }, { x: () => -(band.scrollWidth - window.innerWidth * 0.88), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
      gsap.fromTo(el.querySelector(".mu-walker"), { x: "8vw" }, { x: "30vw", ease: "none", scrollTrigger: { trigger: el, start: "top 70%", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="mural" ref={root}>
      <div className="mu-head">
        <h2 className="display">
          <Lines lines={t.mural.title} />
        </h2>
        <div className="mu-copy">
          <p data-reveal>{t.mural.text}</p>
          <span className="mu-credit mono" data-reveal>
            <Doodle art={zSig} /> {t.mural.credit}
          </span>
        </div>
      </div>
      <div className="mu-wall">
        <div className="mu-band" ref={bandRef} aria-hidden="true">
          {products.map((p) => (
            <img key={p.slug} src={p.mural} alt="" loading="lazy" />
          ))}
        </div>
        <div className="mu-walker" aria-hidden="true">
          <Doodle art={zMascot} />
        </div>
      </div>
    </section>
  );
}

/* ---------- Prodotti ---------- */
/** Scheda prodotto: murale e testi a sinistra, con `bottle` la bottiglia in una colonna a destra. */
export function ProductCard({ p, i, bottle = false }: { p: Product; i: number; bottle?: boolean }) {
  const { t, lang } = useI18n();
  const cart = useCart();
  return (
    <article className="st-card" data-reveal style={{ "--i": i, "--bg": p.bg, "--fg": p.fg, background: p.bg, color: p.fg } as CSSProperties}>
      <Link href={`/${lang}/shop/${p.slug}`} className="st-art" aria-label={`${p.island}, ${p.kind}`}>
        <img src={p.mural} alt="" loading="lazy" />
      </Link>
      {bottle && <img className="st-bottle" src={`/bottles/${p.slug}.webp`} alt={`Sevi ${p.island}, ${p.kind}, 50 cl`} loading="lazy" />}
      <div className="st-body">
        <h3 className="display">
          <Link href={`/${lang}/shop/${p.slug}`}>{p.island}</Link>
        </h3>
        <p className="mono st-kind">
          {p.kind} · {p.abv}
        </p>
        <p className="st-tag">{t.products[p.slug].tagline}</p>
        <div className="st-buy">
          <span className="st-price">
            <b className="display">€{p.price}</b>
            <s>€{p.compareAt}</s>
          </span>
          <button className="btn btn-small" onClick={() => cart.add(p.slug)}>
            {t.shop.add}
          </button>
          {/* senza un pulsante, da telefono non si capiva che ogni isola ha la sua scheda */}
          <Link className="btn btn-small st-more" href={`/${lang}/shop/${p.slug}`}>
            {t.shop.more} {p.island} →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ShopStrip() {
  const { t, lang } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  return (
    <section className="strip">
      <div className="st-head">
        <h2 className="display">
          <Lines lines={t.shop.title} />
        </h2>
        <Link className="btn btn-blue" href={`/${lang}/shop`} data-reveal>
          {t.shop.all}
        </Link>
      </div>
      {/* su telefono le quattro card stanno una di fianco all'altra e si sfogliano, con le frecce sotto */}
      <div className="st-grid st-grid-2 st-row" ref={row}>
        {products.map((p, i) => (
          <ProductCard key={p.slug} p={p} i={i % 2} bottle />
        ))}
      </div>
      <Arrows target={row} label={[t.nav.prev, t.nav.next]} />
    </section>
  );
}

/* ---------- Whale: linea da un litro, in arrivo ---------- */
// Una card per prodotto, nel colore della sua etichetta: balena e forme colorate sono i vettoriali delle etichette.
// Il Triple Sec non ha ancora il PDF: usa la balena e i pallini dell'Happy Hour, in giallo.
export const WHALE: { k: string; n: string; v: string; bg: string; whale: Art; shape: Art; map: Record<string, string> }[] = [
  { k: "gin", n: "London Dry Gin", v: "38%", bg: "#3ebeb2", whale: wWhale, shape: wTeal, map: { "#3ebeb2": "#ffffff" } },
  { k: "vodka", n: "Vodka", v: "40%", bg: "#c2c4c4", whale: wWhaleV, shape: wGrey, map: { "#c2c4c4": "#ffffff" } },
  { k: "bitter", n: "Bitter", v: "25%", bg: "#ee3235", whale: wWhaleR, shape: wStripes, map: { "#ee3235": "#ffffff" } },
  { k: "happy", n: "Happy Hour", v: "12%", bg: "#f15c27", whale: wWhaleH, shape: wDots, map: { "#f15c27": "#ffffff" } },
  { k: "triple", n: "Triple Sec", v: "25%", bg: "#f2b33d", whale: wWhaleH, shape: wDots, map: { "#f15c27": "#ffffff", "#ee312e": "#ffffff" } },
];
export function WhaleTeaser() {
  const { t, lang } = useI18n();
  const row = useRef<HTMLUListElement>(null);
  return (
    <section className="whale">
      <div className="wh-head">
        <div>
          <p className="eyebrow mono" data-reveal>{t.whale.eyebrow}</p>
          <h2 className="wh-title" aria-label={t.whale.title.join(" ")}>
            <span className="display">{t.whale.title[0]}</span>
            <svg className="wh-logo" viewBox={`0 0 ${wLogo.w} ${wLogo.h}`} aria-hidden="true">
              {wLogo.paths.map((p, i) => (
                <path key={i} d={p.d} fill="currentColor" />
              ))}
            </svg>
          </h2>
        </div>
        <div className="wh-side">
          <p className="wh-text" data-reveal>{t.whale.text}</p>
          <Link className="btn btn-light btn-display" href={`/${lang}/locali`} data-reveal>
            {t.whale.cta}
          </Link>
        </div>
      </div>
      <ul className="wh-cards" ref={row}>
        {WHALE.map((w, i) => (
          <li key={w.k} data-reveal style={{ "--i": i, background: w.bg } as CSSProperties}>
            <span className="mono wh-litre">1 L</span>
            <div className="wh-art" aria-hidden="true">
              <Doodle art={w.shape} recolor={w.map} />
              <Doodle art={w.whale} />
            </div>
            <b className="display">{w.n}</b>
            <span className="mono">{w.v} vol</span>
          </li>
        ))}
      </ul>
      <Arrows target={row} label={[t.nav.prev, t.nav.next]} />
    </section>
  );
}

/* ---------- Footer ---------- */
const ICONS = {
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m3.6 7.4 8.4 6.1 8.4-6.1" />
    </>
  ),
  phone: <path d="M6.6 3.5h2.3l1.4 4-1.9 1.4a11 11 0 0 0 6.7 6.7l1.4-1.9 4 1.4v2.3a2.1 2.1 0 0 1-2.3 2.1A16.6 16.6 0 0 1 4.5 5.8a2.1 2.1 0 0 1 2.1-2.3Z" />,
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.400-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  ig: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </>
  ),
};
function Ico({ n }: { n: keyof typeof ICONS }) {
  return (
    <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[n]}
    </svg>
  );
}

export function Footer() {
  const { t, lang } = useI18n();
  const [sent, setSent] = useState(false);
  const mails: [string, string][] = [
    [t.contact.general, "info@sevigin.it"],
    [t.contact.sales, "aleksander@sevigin.it"],
    [t.contact.admin, "amministrazione@sevigin.it"],
  ];
  return (
    <footer className="footer">
      <div className="ft-sky" aria-hidden="true">
        <Doodle art={sCloud3} className="ft-cloud" />
        <Doodle art={sSun} className="ft-sun" />
        <Doodle art={sTown} className="ft-town" />
        <Doodle art={sFish} className="ft-fish" />
        <Sea color="#228f9b" className="ft-sea" />
      </div>
      <div className="ft-claim">
        <h2 className="display">
          <Lines lines={t.footer.claim} />
        </h2>
        <p className="mono" data-reveal>{t.footer.claimSub}</p>
      </div>
      <div className="ft-grid">
        <div className="ft-brand">
          {/* logo ufficiale completo (sigma, SEVI, Premium Spirits) in bianco, senza oro: richiesta dell'utente */}
          <img className="ft-logo" src="/logo/sevi-premium-spirits-white.svg" alt="Sevi Premium Spirits" />
        </div>
        <div>
          <h3 className="ft-h">{t.nav.menu}</h3>
          <nav className="ft-nav">
            <Link href={`/${lang}/shop`}>{t.nav.shop}</Link>
            <Link href={`/${lang}/chi-siamo`}>{t.nav.about}</Link>
            <Link href={`/${lang}/journal`}>{t.nav.journal}</Link>
            <Link href={`/${lang}/locali`}>{t.nav.venues}</Link>
            <Link href={`/${lang}/contatti`}>{t.nav.contact}</Link>
          </nav>
        </div>
        {/* tutti i contatti, ognuno in una pillola con la sua icona (richiesta dell'utente: "tutto così") */}
        <div>
        <h3 className="ft-h">{t.nav.contact}</h3>
        <ul className="ft-contacts">
          {mails.map(([label, mail]) => (
            <li key={mail}>
              <a className="ft-pill" href={`mailto:${mail}`} title={label} aria-label={`${label}: ${mail}`}>
                <Ico n="mail" />
                {mail}
              </a>
            </li>
          ))}
          <li>
            <a className="ft-pill" href="tel:+393406549068" title={t.contact.phoneL}>
              <Ico n="phone" />
              +39 340 6549068
            </a>
          </li>
          <li>
            <a className="ft-pill" href="https://www.instagram.com/sevi.spirits/" target="_blank" rel="noreferrer" title="Instagram">
              <Ico n="ig" />
              @sevi.spirits
            </a>
          </li>
          <li>
            <span className="ft-pill" title={t.contact.address}>
              <Ico n="pin" />
              via Fontana 26, 23885 Calco (LC)
            </span>
          </li>
        </ul>
        </div>
        <form
          className="ft-news"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <label htmlFor="nl">{t.footer.newsletter}</label>
          <div>
            <input id="nl" type="email" required placeholder={t.footer.emailPh} />
            <button className="btn btn-light btn-small">{t.footer.subscribe}</button>
          </div>
          {sent && <p className="ft-note mono">{t.footer.newsSoon}</p>}
        </form>
      </div>
      <div className="ft-legal mono">
        <span>{t.footer.drink}</span>
        <span>{t.footer.company}</span>
        <span>
          <Link href={`/${lang}/privacy`}>{t.footer.privacy}</Link> · <Link href={`/${lang}/termini`}>{t.footer.terms}</Link>
        </span>
      </div>
    </footer>
  );
}

/* ---------- Pagina segnaposto ---------- */
export function Soon() {
  const { t, lang } = useI18n();
  return (
    <section className="soon">
      <Doodle art={zZig} className="soon-zig" />
      <Doodle art={aDots} className="soon-dots" />
      <h1 className="display">
        <Lines lines={t.soon.title} />
      </h1>
      <p>{t.soon.text}</p>
      <Link className="btn btn-light" href={`/${lang}`}>
        {t.soon.back}
      </Link>
      <Doodle art={zMascot} className="soon-mascot" />
      <Doodle art={zBoat} className="soon-boat" />
    </section>
  );
}
