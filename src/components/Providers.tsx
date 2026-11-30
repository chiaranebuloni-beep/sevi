"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Dict, Lang } from "@/i18n/dict";
import { linePrice, type Size } from "@/data/products";
import { scroll } from "@/lib/scroll";

/* ---------- lingua ---------- */
const I18n = createContext<{ t: Dict; lang: Lang } | null>(null);
export const useI18n = () => {
  const v = useContext(I18n);
  if (!v) throw new Error("I18n mancante");
  return v;
};

/* ---------- carrello (solo locale, senza pagamento) ---------- */
type Item = { slug: string; size: Size; qty: number };
type CartCtx = {
  items: Item[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (slug: string, size?: Size, qty?: number) => void;
  setQty: (slug: string, size: Size, qty: number) => void;
};
const Cart = createContext<CartCtx | null>(null);
export const useCart = () => {
  const v = useContext(Cart);
  if (!v) throw new Error("Cart mancante");
  return v;
};
const KEY = "sevi-cart";

export default function Providers({ t, lang, children }: { t: Dict; lang: Lang; children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems((JSON.parse(raw) as Item[]).map((i) => ({ ...i, size: i.size ?? "50" })));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, loaded]);

  const add = useCallback((slug: string, size: Size = "50", qty = 1) => {
    setItems((cur) => {
      const same = (i: Item) => i.slug === slug && i.size === size;
      return cur.some(same) ? cur.map((i) => (same(i) ? { ...i, qty: i.qty + qty } : i)) : [...cur, { slug, size, qty }];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((slug: string, size: Size, qty: number) => {
    const same = (i: Item) => i.slug === slug && i.size === size;
    setItems((cur) => (qty <= 0 ? cur.filter((i) => !same(i)) : cur.map((i) => (same(i) ? { ...i, qty } : i))));
  }, []);

  const cart = useMemo<CartCtx>(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const total = items.reduce((s, i) => s + i.qty * linePrice(i.slug, i.size), 0);
    return { items, count, total, open, setOpen, add, setQty };
  }, [items, open, add, setQty]);

  /* ---------- scroll morbido + ScrollTrigger ---------- */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // su telefoni e tablet lo scorrimento resta quello del sistema: più reattivo e senza lavoro in più
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.11 });
    scroll.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    if (document.documentElement.classList.contains("gate-open")) lenis.stop();
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      scroll.lenis = null;
    };
  }, []);

  /* ---------- comparsa degli elementi [data-reveal] ---------- */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.2 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <I18n.Provider value={{ t, lang }}>
      <Cart.Provider value={cart}>{children}</Cart.Provider>
    </I18n.Provider>
  );
}
