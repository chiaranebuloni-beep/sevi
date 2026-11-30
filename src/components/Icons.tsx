import type { ReactNode } from "react";

/** Disegni a tratto grosso nello stile delle etichette (occhietti e trattini), per i riquadri di shop e Chi siamo. */
function Line({ children }: { children: ReactNode }) {
  return (
    <svg className="doodle" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Alambicco: distillazione artigianale, pochi alla volta. */
export function StillIcon() {
  return (
    <Line>
      <path d="M7 43c0-9 5.8-15 14-15s14.2 6 14 15.2C34.800 52 29 57 21 57S7 51.800 7 43Z" />
      <path d="M15.500 29c-1.2-6 .8-10.500 5.600-10.500S27.800 23 26.500 29" />
      <path d="M21 18.500c.2-6 5-10 12-10 9 0 14 6 16.500 17.500" />
      <path d="M50 32.500c3 4.200 4.500 6.800 4.500 9a4.500 4.500 0 0 1-9 0c0-2.200 1.500-4.800 4.500-9Z" />
      <path d="M44 53.500c4-.5 8.500-.5 12.500 0l-.8 5c-.2 1.500-1.2 2.300-2.7 2.300h-5.500c-1.500 0-2.500-.8-2.700-2.300Z" />
      <path d="M17.500 41v3.500M24.500 41v3.500M13 61.500l1.500-1M21 62.500v-1M29 61.500l-1.500-1" />
    </Line>
  );
}

/** Bicchiere con cannuccia: il liquido che unisce Grecia e Italia. */
export function GlassIcon() {
  return (
    <Line>
      <path d="M13 21c11.500-1 25-1 36.500 0l-4 34c-.4 3.200-2.300 5-5.500 5H23c-3.2 0-5-1.8-5.500-5Z" />
      <path d="M16.500 33c5-4 9.500 3.500 15 0s10.500 3.800 15 .2" />
      <path d="M36.500 32 45 7.500l9-2" />
      <path d="M25.500 43v4M36.500 43v4" />
      <path d="M13 12.500 9.500 9M21 11.500 20.500 6.500M8 19.500l-4.500-.8" />
    </Line>
  );
}

/** Bottiglia da 50 cl e mignon, con il tappo in legno. */
export function BottlesIcon() {
  return (
    <Line>
      <path d="M12.5 7.5c5-.6 10.500-.6 15.500 0l.2 14c-5 .6-10.800.6-15.800 0Z" />
      <path d="M9 31c0-4.500 2.500-6.500 7-6.500l8.500.1c4.500 0 6.800 2.200 6.900 6.600l.2 20c0 4-2 6-6 6l-10.500.1c-4 0-6-2-6-6Z" />
      <path d="M43 32.500c3.500-.4 7.500-.4 10.800 0l.1 8c-3.500.4-7.600.4-11 0Z" />
      <path d="M40.500 48c0-3 1.700-4.300 4.500-4.300h6.800c2.800 0 4.300 1.500 4.300 4.400v5c0 2.8-1.5 4.2-4.3 4.2H45c-2.8 0-4.4-1.4-4.4-4.2Z" />
      <path d="M17 39v3M24 39v3M46 50v1.5M51 50v1.5" />
      <path d="m43 20 3.5-3.500M46.500 25H51M38.500 16l.8-4.500" />
    </Line>
  );
}
