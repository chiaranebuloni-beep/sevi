"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { extras, linePrice, products, sizeLabel } from "@/data/products";
import Wordmark from "./Wordmark";
import Doodle from "./Doodle";
import { useCart, useI18n } from "./Providers";

import sMascot from "@/art/s-mascot.json";
import sPinkDots from "@/art/s-pinkdots.json";
import sSun from "@/art/s-sun.json";
import sWave from "@/art/s-wave.json";
import zZig from "@/art/z-zig.json";

export default function Header() {
  const { t, lang } = useI18n();
  const cart = useCart();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const other = lang === "it" ? "en" : "it";
  const swap = pathname.replace(/^\/(it|en)/, `/${other}`);
  const links = [
    { href: `/${lang}/shop`, label: t.nav.shop },
    { href: `/${lang}/chi-siamo`, label: t.nav.about },
    { href: `/${lang}/journal`, label: t.nav.journal },
    { href: `/${lang}/locali`, label: t.nav.venues },
    { href: `/${lang}/contatti`, label: t.nav.contact },
  ];

  return (
    <>
      <header className="header">
        <Link href={`/${lang}`} className="header-logo" aria-label="Sevi, home">
          <Wordmark />
        </Link>
        <nav className="header-nav" aria-label="Principale">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <Link href={swap} className="header-lang mono" aria-label={other === "en" ? "English" : "Italiano"}>
            {other.toUpperCase()}
          </Link>
          <button className="header-cart" onClick={() => cart.setOpen(true)} aria-label={t.nav.cart}>
            <svg className="header-bag" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11.4 14.6V10.2c0-6 9-6.200 9.200-.1v4.500" />
              <path d="M6.900 12.500c5.800-.5 12.300-.5 18.300.1l1.300 13.300c.1 1.400-.7 2.200-2 2.200l-16.800.1c-1.400 0-2.200-.9-2.100-2.300Z" />
              <ellipse cx="13" cy="20.4" rx="1.300" ry="1.900" fill="currentColor" stroke="none" />
              <ellipse cx="19" cy="20.4" rx="1.300" ry="1.900" fill="currentColor" stroke="none" />
              <path d="M27.200 6.600l1.900-1.900M28.600 10.400h2.200M24.300 4.200l.5-2.300" strokeWidth="2.200" />
            </svg>
            <b className="mono">{cart.count}</b>
          </button>
          <button className="header-burger" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={menu ? t.nav.close : t.nav.menu}>
            <i />
            <i />
          </button>
        </div>
      </header>

      <div className={`menu ${menu ? "is-open" : ""}`} aria-hidden={!menu}>
        <div className="menu-art" aria-hidden="true">
          <Doodle art={sPinkDots} />
          <Doodle art={sSun} tint="#44b8db" />
        </div>
        <nav className="display">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="menu-art" aria-hidden="true">
          <Doodle art={zZig} />
          <Doodle art={sMascot} className="menu-mascot" />
          <Doodle art={sWave} />
        </div>
      </div>

      <div className={`cart-veil ${cart.open ? "is-open" : ""}`} onClick={() => cart.setOpen(false)} />
      <aside className={`cart ${cart.open ? "is-open" : ""}`} aria-hidden={!cart.open} aria-label={t.cart.title} data-lenis-prevent>
        <div className="cart-head">
          <h2 className="display">{t.cart.title}</h2>
          <button className="cart-close mono" onClick={() => cart.setOpen(false)}>
            {t.nav.close}
          </button>
        </div>
        <div className="cart-body">
          {cart.items.length === 0 && <p className="cart-empty">{t.cart.empty}</p>}
          {cart.items.map((it) => {
            const p = products.find((x) => x.slug === it.slug);
            const e = extras.find((x) => x.slug === it.slug);
            if (!p && !e) return null;
            const title = p ? p.island : t.shopPage.extras[e!.slug].t;
            const sub = p ? `${p.kind} · ${sizeLabel(it.size)}` : "";
            const thumb = p ? { backgroundImage: `url(${p.mural})`, backgroundColor: p.bg } : { backgroundImage: `url(${e!.img})`, backgroundSize: "cover", backgroundPosition: "50% 50%" };
            return (
              <div className="cart-item" key={it.slug + it.size}>
                <div className="cart-thumb" style={thumb} />
                <div className="cart-meta">
                  <b className="display">{title}</b>
                  {sub && <span>{sub}</span>}
                  <div className="cart-qty mono">
                    <button onClick={() => cart.setQty(it.slug, it.size, it.qty - 1)} aria-label="-">−</button>
                    <span>{it.qty}</span>
                    <button onClick={() => cart.setQty(it.slug, it.size, it.qty + 1)} aria-label="+">+</button>
                  </div>
                </div>
                <b className="cart-price mono">€{linePrice(it.slug, it.size) * it.qty}</b>
              </div>
            );
          })}
        </div>
        <div className="cart-foot">
          <div className="cart-total">
            <span>{t.cart.total}</span>
            <b className="display">€{cart.total}</b>
          </div>
          <button className="btn btn-dark" disabled>
            {t.cart.checkout}
          </button>
          <p className="cart-note">{t.cart.soon}</p>
        </div>
      </aside>
    </>
  );
}
