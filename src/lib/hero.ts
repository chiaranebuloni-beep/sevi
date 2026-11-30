// Stato condiviso tra la sezione hero (HTML) e la bottiglia (WebGL).
export type HeroState = { p: number; px: number; py: number; intro: number; auto?: number };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Avanzamento 0..1 della comparsa del prodotto k (k >= 1) dato lo scroll p (0..n-1). */
export function reveal(p: number, k: number) {
  const s = clamp(p - (k - 1));
  return ease(clamp((s - 0.12) / 0.76));
}

/** Posizione della linea d'onda: frazione dal basso, da -0.12 (nascosta) a 1.12 (tutto coperto). */
export const line = (r: number) => r * 1.24 - 0.12;
