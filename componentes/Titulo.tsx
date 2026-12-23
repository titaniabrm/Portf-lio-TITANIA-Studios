"use client";

import gsap from "gsap";
import { useEffect, useRef, type ReactNode } from "react";
import { usePreferencias } from "./Preferencias";
import { ENTRADA } from "./Rolagem";

/** Título que entra por um corte inclinado quando aparece. O texto corrido da página nunca é escondido. */
export function Titulo({ as: Tag = "h2", className, children }: { as?: "h2" | "h3"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { calmo } = usePreferencias();
  useEffect(() => {
    const el = ref.current;
    // O que já está na tela não some para reaparecer.
    if (!el || calmo || el.getBoundingClientRect().top < innerHeight * 0.92) return;
    const t = gsap.fromTo(
      el,
      { clipPath: ENTRADA.de, x: -28 },
      { clipPath: ENTRADA.para, x: 0, duration: 1.15, ease: "expo.out", clearProps: "clipPath,transform", scrollTrigger: { trigger: el, start: "top 86%", once: true } },
    );
    return () => {
      t.scrollTrigger?.kill();
      t.revert();
    };
  }, [calmo]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
