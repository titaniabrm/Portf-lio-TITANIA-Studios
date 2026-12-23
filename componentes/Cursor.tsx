"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { usePreferencias } from "./Preferencias";

/** Uma lasca segue o ponteiro, e os elementos com data-ima são puxados de leve por ele. O cursor do sistema continua visível. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const { calmo } = usePreferencias();

  useEffect(() => {
    const el = ref.current;
    if (!el || calmo || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    let ima: HTMLElement | null = null;
    const mover = (e: PointerEvent) => {
      x(e.clientX + 78);
      y(e.clientY + 78);
      const alvo = e.target instanceof Element ? e.target : null;
      el.dataset.sobre = String(Boolean(alvo?.closest("a,button,input,select,[data-arraste],[data-tela]")));
      const novo = alvo?.closest<HTMLElement>("[data-ima]") ?? null;
      if (ima && ima !== novo) gsap.to(ima, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.5)" });
      ima = novo;
      if (ima) {
        const r = ima.getBoundingClientRect();
        gsap.to(ima, { x: (e.clientX - r.left - r.width / 2) * 0.16, y: (e.clientY - r.top - r.height / 2) * 0.24, duration: 0.35, ease: "power2.out" });
      }
    };
    addEventListener("pointermove", mover, { passive: true });
    return () => removeEventListener("pointermove", mover);
  }, [calmo]);

  return (
    <div ref={ref} className="rastro" aria-hidden="true">
      <i />
    </div>
  );
}
