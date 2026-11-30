"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { extras, linePrice, products, sizeLabel } from "@/data/products";
import Wordmark from "./Wordmark";
import { useCart, useI18n } from "./Providers";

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
            <span>{t.nav.cart}</span>
            <b className="mono">{cart.count}</b>
          </button>
          <button className="header-burger" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label={menu ? t.nav.close : t.nav.menu}>
            <i />
            <i />
          </button>
        </div>
      </header>

      <div className={`menu ${menu ? "is-open" : ""}`} aria-hidden={!menu}>
        <nav className="display">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1}>
              {l.label}
            </Link>
          ))}
        </nav>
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
