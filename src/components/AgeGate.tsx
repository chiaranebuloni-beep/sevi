"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import gsap from "gsap";
import { scroll } from "@/lib/scroll";
import Doodle, { Sea } from "./Doodle";
import Wordmark from "./Wordmark";
import { useI18n } from "./Providers";

import zMascot from "@/art/z-mascot.json";
import zBoat from "@/art/z-boat.json";
import zBoat2 from "@/art/z-boat2.json";
import sCloud1 from "@/art/s-cloud1.json";
import sCloud2 from "@/art/s-cloud2.json";
import sCloud4 from "@/art/s-cloud4.json";
import sSun from "@/art/s-sun.json";
import mDots from "@/art/m-dots.json";
import aChev from "@/art/a-chev.json";

const KEY = "sevi-18";
type Phase = "checking" | "open" | "denied" | "leaving" | "done";

const WAVE = "M0 60 C 60 0 120 0 180 60 S 300 120 360 60 S 480 0 540 60 S 660 120 720 60 S 840 0 900 60 S 1020 120 1080 60 S 1200 0 1260 60 S 1380 120 1440 60 V 120 H 0 Z";

export default function AgeGate() {
  const { t, lang } = useI18n();
  const [phase, setPhase] = useState<Phase>("checking");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (localStorage.getItem(KEY) === "1") {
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
    localStorage.setItem(KEY, "1");
    const el = root.current!;
    const html = document.documentElement;
    const tl = gsap.timeline();
    tl.to(el.querySelector(".gate-mascot"), { y: "-14vh", rotate: -10, duration: 0.32, ease: "power2.out" })
      .to(el.querySelector(".gate-mascot"), { y: "0vh", rotate: 0, duration: 0.3, ease: "power2.in" })
      .fromTo(el.querySelector(".gate-curtain"), { yPercent: 125 }, { yPercent: 0, duration: 0.75, ease: "power3.inOut" }, 0.25)
      .add(() => {
        el.classList.add("is-covered");
        window.scrollTo(0, 0);
        html.dataset.entered = "1";
        window.dispatchEvent(new Event("sevi:enter"));
      })
      .to(el.querySelector(".gate-curtain"), { yPercent: -125, duration: 0.85, ease: "power3.inOut" }, "+=0.05")
      .add(() => {
        html.classList.remove("gate-open");
        scroll.lenis?.start();
        setPhase("done");
      });
  };

  if (phase === "done") return null;
  const denied = phase === "denied";
  const title = denied ? t.gate.deniedTitle : t.gate.title;

  return (
    <div className={`gate ${phase === "checking" ? "" : "is-ready"} ${denied ? "is-denied" : ""}`} ref={root} role="dialog" aria-modal="true" aria-label={t.gate.title.join(" ")}>
      <div className="gate-scene" aria-hidden="true">
        <Doodle art={sSun} className="g-sun" pop />
        <Doodle art={sCloud2} className="g-cloud g-cloud-a" pop />
        <Doodle art={sCloud1} className="g-cloud g-cloud-b" pop />
        <Doodle art={sCloud4} className="g-cloud g-cloud-c" pop />
        <Doodle art={mDots} className="g-dots" pop />
        <Doodle art={aChev} className="g-chev" tint="#f9b234" pop />
        <Sea color="#44b8db" className="g-sea" />
        <Doodle art={zBoat} className="g-boat g-boat-a" />
        <Doodle art={zBoat2} className="g-boat g-boat-b" />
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
        <Doodle art={zMascot} pop />
      </div>

      <div className="gate-curtain" aria-hidden="true">
        <svg className="gc-top" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d={WAVE} /></svg>
        <svg className="gc-bottom" viewBox="0 0 1440 120" preserveAspectRatio="none"><path d={WAVE} /></svg>
      </div>
    </div>
  );
}
