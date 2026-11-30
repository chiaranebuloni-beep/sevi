export type Product = {
  slug: "mykonos" | "zante" | "santorini" | "chios";
  island: string;
  kind: string;
  abv: string;
  size: string;
  price: number;
  compareAt: number;
  bg: string;
  fg: string;
  accent: string;
  label: string;
  mural: string;
  /** Mignon da 5 cl: stessa etichetta, bottiglietta con tappo a vite. */
  mini: { price: number; img: string };
  /** Tre colori dell'etichetta, ciascuno con il colore del testo che ci si legge sopra: usati nei box della scheda. */
  pal: [string, string][];
  /** Larghezza del nome in em con Megion Bold: serve a far riempire lo schermo al titolo gigante. */
  em: number;
};

/** "u" = formato unico, per regali e accessori. */
export type Size = "50" | "5" | "u";
export const sizeLabel = (s: Size) => (s === "5" ? "5 cl" : "50 cl");
export const priceOf = (p: Product, s: Size) => (s === "5" ? p.mini.price : p.price);

// Prezzi e gradazioni: shop attuale sevigin.it ed etichette 50 cl.
export const products: Product[] = [
  { slug: "mykonos", island: "MYKONOS", kind: "London Dry Gin", abv: "42%", size: "50 cl", price: 45, compareAt: 50, bg: "#44b8db", fg: "#ffffff", accent: "#f9e481", label: "/labels/mykonos", mural: "/murals/mykonos.webp", mini: { price: 5, img: "/minis/mykonos.webp" }, pal: [["#116592", "#ffffff"], ["#f9e481", "#1d1d1b"], ["#c9870e", "#ffffff"]], em: 4.73 },
  { slug: "zante", island: "ZANTE", kind: "London Dry Gin Agrumato", abv: "42%", size: "50 cl", price: 45, compareAt: 50, bg: "#ff5700", fg: "#ffffff", accent: "#1c6ab0", label: "/labels/zante", mural: "/murals/zante.webp", mini: { price: 5, img: "/minis/zante.webp" }, pal: [["#1c6ab0", "#ffffff"], ["#33a936", "#ffffff"], ["#6bc2b7", "#1d1d1b"]], em: 2.93 },
  { slug: "santorini", island: "SANTORINI", kind: "Navy Strength Gin", abv: "57,5%", size: "50 cl", price: 50, compareAt: 55, bg: "#1d1d1b", fg: "#ffffff", accent: "#e7287a", label: "/labels/santorini", mural: "/murals/santorini.webp", mini: { price: 6, img: "/minis/santorini.webp" }, pal: [["#e7287a", "#ffffff"], ["#4071b7", "#ffffff"], ["#6abfa6", "#1d1d1b"]], em: 5.2 },
  { slug: "chios", island: "CHIOS", kind: "Premium Mastiha", abv: "30%", size: "50 cl", price: 40, compareAt: 45, bg: "#f4eedf", fg: "#1d1d1b", accent: "#f9b234", label: "/labels/mastiha", mural: "/murals/mastiha.webp", mini: { price: 5, img: "/minis/chios.webp" }, pal: [["#6bc0af", "#1d1d1b"], ["#f9b234", "#1d1d1b"], ["#fdeb36", "#1d1d1b"]], em: 3.02 },
];

export const bySlug = (slug: string) => products.find((p) => p.slug === slug);

/** Regali e accessori dello shop attuale (seconda pagina della collezione). */
export type ExtraSlug = "box" | "gocce" | "maglietta" | "calze";
export type Extra = { slug: ExtraSlug; price: number; img: string };
export const extras: Extra[] = [
  { slug: "gocce", price: 20, img: "/extras/gocce.webp" },
  { slug: "box", price: 8, img: "/extras/box.webp" },
  { slug: "maglietta", price: 18, img: "/extras/maglietta.webp" },
  { slug: "calze", price: 10, img: "/extras/calze.webp" },
];

/** Prezzo di una riga di carrello, che sia bottiglia, mignon o accessorio. */
export function linePrice(slug: string, size: Size) {
  const p = bySlug(slug);
  if (p) return priceOf(p, size);
  return extras.find((e) => e.slug === slug)?.price ?? 0;
}
