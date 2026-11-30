"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { scroll } from "@/lib/scroll";
import Doodle, { Sea } from "./Doodle";
import Wordmark from "./Wordmark";
import { useI18n } from "./Providers";

import zMascot from "@/art/z-mascot.json";
import zBoat from "@/art/z-boat.json";
import sCloud2 from "@/art/s-cloud2.json";
import sSun from "@/art/s-sun.json";

type Phase = "checking" | "open" | "denied" | "leaving" | "done";

/* La verifica si ripete a ogni nuovo accesso (come engine.land): sul dispositivo non resta memoria.
   Vale finché la pagina è aperta. Il cambio lingua la ricarica, quindi porta con sé un lasciapassare di pochi secondi. */
const PASS = "sevi-18-lingua";
let entered = false;
export function keepEntry() {
  if (entered) sessionStorage.setItem(PASS, String(Date.now()));
}

export default function AgeGate() {
  const { t, lang } = useI18n();
  const [phase, setPhase] = useState<Phase>("checking");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const stamp = Number(sessionStorage.getItem(PASS));
    sessionStorage.removeItem(PASS);
    if (stamp && Date.now() - stamp < 15000) entered = true;
    if (entered) {
      html.dataset.entered = "1";
      window.dispatchEvent(new Event("sevi:enter"));
      setPhase("done");
      return;
    }
    html.classList.add("gate-open");
    scroll.lenis?.stop();
    setPhase("open");
  }, []);

  const enter = () => {
    if (phase !== "open" && phase !== "denied") return;
    setPhase("leaving");
    entered = true;
    const el = root.current!;
    const html = document.documentElement;
    // Nessuna tenda di passaggio: la verifica sfuma e sotto parte l'ingresso della bottiglia.
    window.scrollTo(0, 0);
    html.dataset.entered = "1";
    window.dispatchEvent(new Event("sevi:enter"));
    // dissolvenza con CSS e chiusura a tempo: non dipende dai fotogrammi, quindi non può restare bloccata
    el.style.transition = "opacity 0.4s ease-out";
    el.style.opacity = "0";
    el.style.pointerEvents = "none";
    window.setTimeout(() => {
      html.classList.remove("gate-open");
      scroll.lenis?.start();
      setPhase("done");
    }, 420);
  };

  if (phase === "done") return null;
  const denied = phase === "denied";
  const title = denied ? t.gate.deniedTitle : t.gate.title;

  return (
    <div className={`gate ${phase === "checking" ? "" : "is-ready"} ${denied ? "is-denied" : ""}`} ref={root} role="dialog" aria-modal="true" aria-label={t.gate.title.join(" ")}>
      {/* pochi elementi, fermi, ognuno nel suo angolo: niente sopra il titolo o i testi */}
      <div className="gate-scene" aria-hidden="true">
        <Doodle art={sSun} className="g-sun" />
        <Doodle art={sCloud2} className="g-cloud-a" />
        <Sea color="#44b8db" className="g-sea" />
        <Doodle art={zBoat} className="g-boat-a" />
      </div>

      <div className="gate-inner">
        <Wordmark className="gate-logo" />
        <h1 className="gate-title display" key={denied ? "d" : "o"}>
          {title.map((l, i) => (
            <span className="gate-line" key={i}>
              {l.split("").map((ch, j) => (
                <span className="ch" key={j} style={{ "--j": j + i * 5 } as CSSProperties}>
                  {ch === " " ? " " : ch}
                </span>
              ))}
            </span>
          ))}
        </h1>
        {denied ? (
          <>
            <p className="gate-text">{t.gate.deniedText}</p>
            <div className="gate-actions">
              <button className="btn btn-ghost" onClick={() => setPhase("open")}>
                {t.gate.back}
              </button>
            </div>
          </>
        ) : (
          <div className="gate-actions">
            <button className="btn btn-light" onClick={enter}>
              {t.gate.yes}
            </button>
            <button className="btn btn-ghost" onClick={() => setPhase("denied")}>
              {t.gate.no}
            </button>
          </div>
        )}
        <p className="gate-legal">{t.gate.legal}</p>
        <div className="gate-lang mono">
          <Link href="/it" className={lang === "it" ? "on" : ""}>IT</Link>
          <span>/</span>
          <Link href="/en" className={lang === "en" ? "on" : ""}>EN</Link>
        </div>
      </div>

      <div className="gate-mascot" aria-hidden="true">
        <Doodle art={zMascot} />
      </div>

    </div>
  );
}
