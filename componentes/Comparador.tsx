"use client";

import { useEffect, useRef, useState } from "react";
import type { Comparacao } from "@/conteudo/tipos";
import { Imagem } from "./Midia";
import { usePreferencias } from "./Preferencias";

/** Duas imagens do mesmo ponto de vista, separadas por um corte inclinado que se arrasta ou move pelo teclado. */
export function Comparador({ dados, proporcao = "16 / 9", tamanhos = "100vw" }: { dados: Comparacao; proporcao?: string; tamanhos?: string }) {
  const { t, calmo } = usePreferencias();
  const [p, setP] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const mexido = useRef(false);

  // Ao aparecer, o corte faz um passeio curto para mostrar que se move.
  useEffect(() => {
    const el = ref.current;
    if (!el || calmo) return;
    let id = 0;
    const o = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        o.disconnect();
        const t0 = performance.now();
        const passo = (agora: number) => {
          const k = (agora - t0) / 1800;
          if (mexido.current || k >= 1) return;
          setP(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k));
          id = requestAnimationFrame(passo);
        };
        id = requestAnimationFrame(passo);
      },
      { threshold: 0.6 },
    );
    o.observe(el);
    return () => {
      o.disconnect();
      cancelAnimationFrame(id);
    };
  }, [calmo]);

  return (
    <figure>
      <div ref={ref} className="comparador moldura" style={{ aspectRatio: proporcao, ["--p" as string]: `${p}%` }}>
        <Imagem arquivo={dados.antes.arquivo} alt={dados.antes.alt} tamanhos={tamanhos} />
        <div className="depois">
          <Imagem arquivo={dados.depois.arquivo} alt={dados.depois.alt} tamanhos={tamanhos} />
        </div>
        <span className="etiqueta left-[calc(var(--corte)+0.6rem)]">{t(dados.rotulos[0])}</span>
        <span className="etiqueta right-4">{t(dados.rotulos[1])}</span>
        <div className="fio" />
        <span className="pega" aria-hidden="true">
          <svg width="22" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M7 1 1 7l6 6M15 1l6 6-6 6" />
          </svg>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(p)}
          aria-label={`${t(dados.rotulos[0])} / ${t(dados.rotulos[1])}`}
          onChange={(e) => {
            mexido.current = true;
            setP(Number(e.target.value));
          }}
        />
      </div>
      <figcaption className="miudo mt-3">{t(dados.legenda)}</figcaption>
    </figure>
  );
}
