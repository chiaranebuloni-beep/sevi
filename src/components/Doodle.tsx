import type { CSSProperties } from "react";
import type { Art } from "@/lib/art";

const BLACK = new Set(["#000", "#000000", "#1d1d1b"]);

/** Disegno vettoriale preso dalle etichette. `ink` ricolora solo i tratti neri, `tint` tutto. */
export default function Doodle({
  art,
  className = "",
  style,
  ink,
  tint,
  recolor,
  halo,
  pop = false,
}: {
  art: Art;
  className?: string;
  style?: CSSProperties;
  ink?: string;
  tint?: string;
  /** Sostituisce singoli colori dell'originale, es. { "#ee3235": "#fff" }. */
  recolor?: Record<string, string>;
  /** Bordo continuo dietro al disegno, per staccare i tratti neri da un fondo scuro. */
  halo?: string;
  pop?: boolean;
}) {
  return (
    <svg className={`doodle ${pop ? "pop" : ""} ${className}`} viewBox={halo ? `-3 -3 ${art.w + 6} ${art.h + 6}` : `0 0 ${art.w} ${art.h}`} style={style} aria-hidden="true">
      {halo && (
        <g fill={halo} stroke={halo} strokeWidth="5" strokeLinejoin="round">
          {art.paths.map((p, i) => (
            <path key={i} d={p.d} />
          ))}
        </g>
      )}
      {art.paths.map((p, i) => (
        <path
          key={i}
          d={p.d}
          fill={tint ?? recolor?.[p.f] ?? (ink && BLACK.has(p.f) ? ink : p.f)}
          fillRule={p.fr as "evenodd" | "nonzero" | undefined}
          style={pop ? ({ "--i": i } as CSSProperties) : undefined}
        />
      ))}
    </svg>
  );
}

/** Mare continuo: due file di onde disegnate come un unico tratto, senza giunte. */
export function Sea({ color, className = "" }: { color: string; className?: string }) {
  const period = 180, amp = 34, W = 2340;
  const row = (y: number, shift: number) => {
    let d = `M ${-period * 2 + shift} ${y}`;
    for (let x = -period * 2; x < W + period; x += period) d += ` q ${period / 4} ${-amp} ${period / 2} 0 t ${period / 2} 0`;
    return d;
  };
  return (
    <svg className={`sea ${className}`} viewBox={`0 0 ${W} 150`} aria-hidden="true">
      <path d={row(48, 0)} fill="none" stroke={color} strokeWidth="24" strokeLinecap="round" />
      <path d={row(112, period / 2)} fill="none" stroke={color} strokeWidth="24" strokeLinecap="round" />
    </svg>
  );
}
