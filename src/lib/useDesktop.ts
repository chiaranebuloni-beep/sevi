"use client";

import { useEffect, useState } from "react";

/** true solo su schermi larghi. Al primo disegno è false: su telefono il 3D non viene mai montato. */
export function useDesktop() {
  const [desk, setDesk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 821px)");
    const on = () => setDesk(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return desk;
}
