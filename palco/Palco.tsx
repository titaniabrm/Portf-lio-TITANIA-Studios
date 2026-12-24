"use client";

import gsap from "gsap";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { usePreferencias } from "@/componentes/Preferencias";
import type { Cena } from "./cena";
import { estado } from "./coreografia";
import { conexaoLenta } from "./qualidade";

/** Avisos da cena para a página (a abertura espera por eles). */
export type FasePalco = 0 | 1 | 2 | 3 | "sem3d";
const ouvintes = new Set<(f: FasePalco) => void>();
let fase: FasePalco = 0;

function anunciar(f: FasePalco): void {
  fase = f;
  document.documentElement.dataset.palco = f === "sem3d" ? "off" : f === 3 ? "on" : "carregando";
  ouvintes.forEach((o) => o(f));
}

export function ouvirPalco(o: (f: FasePalco) => void): () => void {
  ouvintes.add(o);
  o(fase);
  return () => ouvintes.delete(o);
}

/** Canvas único, atrás do conteúdo, que sobrevive à troca de páginas. */
export function Palco() {
  const { qualidade, calmo, definirNivelAtual } = usePreferencias();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cena = useRef<Cena | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const caminho = usePathname();
  const desligada = qualidade === "estatica";
  const escolha = useRef(qualidade);

  useEffect(() => {
    estado.calmo = calmo;
  }, [calmo]);

  // Mudar o nível não recria a cena, só os ajustes.
  useEffect(() => {
    escolha.current = qualidade;
    if (qualidade === "estatica") return;
    if (cena.current) {
      cena.current.definirNivel(qualidade === "auto" ? null : qualidade);
      return;
    }
    // A cena caiu para "Sem 3D" sozinha e a pessoa pediu 3D de novo: recomeça com um canvas novo.
    if (fase !== "sem3d") return;
    const id = setTimeout(() => setTentativa((n) => n + 1), 0);
    return () => clearTimeout(id);
  }, [qualidade]);

  useEffect(() => {
    if (desligada || (escolha.current === "auto" && conexaoLenta())) {
      anunciar("sem3d");
      definirNivelAtual("estatica");
      return;
    }
    let cancelado = false;
    let quadro: (() => void) | null = null;
    const comecar = () => {
      import("./cena")
        .then(({ Cena }) => {
          if (cancelado || !canvas.current) return;
          const q = escolha.current;
          const c = Cena.criar(canvas.current, q === "estatica" ? "auto" : q, {
            etapa: (n) => anunciar(n as FasePalco),
            nivel: (n) => {
              definirNivelAtual(n);
              if (n === "estatica") {
                anunciar("sem3d");
                cena.current?.dispose();
                cena.current = null;
              }
            },
            recriar: () => setTentativa((t) => t + 1),
          });
          if (!c) {
            anunciar("sem3d");
            definirNivelAtual("estatica");
            return;
          }
          cena.current = c;
          if (process.env.NODE_ENV !== "production") {
            void import("./estudio").then(({ lerReflexos }) => Object.assign(window, { __cena: c, __estado: estado, __lerReflexos: lerReflexos }));
          }
          quadro = () => cena.current?.quadro();
          gsap.ticker.add(quadro);
        })
        .catch((e) => {
          console.error("A cena 3D não carregou; seguindo com a versão sem 3D.", e);
          anunciar("sem3d");
          definirNivelAtual("estatica");
        });
    };
    // Primeiro o texto aparece, depois a cena começa a carregar.
    // Sem abertura rodando em telas de toque, espera uma folga maior para não disputar CPU na primeira pintura.
    const esperaAbertura = document.documentElement.dataset.abertura === "sim";
    const atraso = esperaAbertura ? 0 : 200;
    let ocioso: number | null = null;
    const id = setTimeout(() => {
      if (cancelado) return;
      if (!esperaAbertura && "requestIdleCallback" in window) ocioso = requestIdleCallback(comecar, { timeout: 500 });
      else comecar();
    }, atraso);
    return () => {
      cancelado = true;
      clearTimeout(id);
      if (ocioso !== null && "cancelIdleCallback" in window) cancelIdleCallback(ocioso);
      if (quadro) gsap.ticker.remove(quadro);
      cena.current?.dispose();
      cena.current = null;
    };
  }, [desligada, tentativa, definirNivelAtual]);

  // Outra página ou altura diferente: reler as marcas do DOM.
  useEffect(() => {
    const medir = () => cena.current?.medir();
    const t = setTimeout(medir, 60);
    const obs = new ResizeObserver(() => medir());
    obs.observe(document.body);
    return () => {
      clearTimeout(t);
      obs.disconnect();
    };
  }, [caminho, tentativa]);

  return <canvas key={tentativa} ref={canvas} className="palco" aria-hidden="true" />;
}
