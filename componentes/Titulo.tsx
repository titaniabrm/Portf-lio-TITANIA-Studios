"use client";

import gsap from "gsap";
import { useEffect, useRef, type ReactNode } from "react";
import { usePreferencias } from "./Preferencias";
import { ENTRADA } from "./Rolagem";

type Entrada = { el: HTMLHeadingElement; aplicar: () => void };
const fila = new Set<Entrada>();
let agendado = 0;

/** Agrupa todas as leituras de layout antes de escrever estilos, evitando forced reflow. */
function enfileirar(item: Entrada): () => void {
  fila.add(item);
  if (!agendado) {
    agendado = requestAnimationFrame(() => {
      agendado = 0;
      const itens = [...fila];
      fila.clear();
      const limite = innerHeight * 0.92;
      const fora = itens.filter((x) => x.el.getBoundingClientRect().top >= limite);
      for (const x of fora) x.aplicar();
    });
  }
  return () => {
    fila.delete(item);
  };
}

/** Título que entra por um corte inclinado quando aparece. O texto corrido da página nunca é escondido. */
export function Titulo({ as: Tag = "h2", className, children }: { as?: "h2" | "h3"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { calmo } = usePreferencias();
  useEffect(() => {
    const el = ref.current;
    if (!el || calmo) return;
    let tween: gsap.core.Tween | null = null;
    let ativo = true;
    const cancelar = enfileirar({
      el,
      aplicar: () => {
        if (!ativo) return;
        tween = gsap.fromTo(
          el,
          { clipPath: ENTRADA.de, x: -28 },
          { clipPath: ENTRADA.para, x: 0, duration: 1.15, ease: "expo.out", clearProps: "clipPath,transform", scrollTrigger: { trigger: el, start: "top 86%", once: true } },
        );
      },
    });
    return () => {
      ativo = false;
      cancelar();
      tween?.scrollTrigger?.kill();
      tween?.revert();
    };
  }, [calmo]);
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
