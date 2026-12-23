"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { usePreferencias } from "./Preferencias";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/** Entrada dos títulos: um corte inclinado que corre da esquerda para a direita. */
export const ENTRADA = {
  de: "polygon(-30% -20%, -30% -20%, -55% 120%, -55% 120%)",
  para: "polygon(-30% -20%, 155% -20%, 130% 120%, -55% 120%)",
};

/** Leva até uma seção (seletor) ou ao topo (0), com ou sem rolagem suave. */
export function irPara(alvo: string | number): void {
  // O foco acompanha a rolagem: o próximo Tab continua a partir da seção.
  if (typeof alvo === "string") {
    const el = document.querySelector<HTMLElement>(alvo);
    if (el && !el.hasAttribute("tabindex")) el.tabIndex = -1;
    el?.focus({ preventScroll: true });
  }
  if (lenis) {
    lenis.scrollTo(alvo, { duration: 1.5, force: true });
    return;
  }
  if (typeof alvo === "number") scrollTo({ top: alvo });
  else document.querySelector(alvo)?.scrollIntoView();
}

export function travarRolagem(sim: boolean): void {
  // Sem Lenis (movimento reduzido), quem segura o fundo é o próprio documento.
  if (!lenis) document.documentElement.style.overflow = sim ? "hidden" : "";
  else if (sim) lenis.stop();
  else lenis.start();
}

/** Rolagem suave e um único relógio (o do GSAP) para página e cena 3D. */
export function Rolagem() {
  const { calmo } = usePreferencias();
  const caminho = usePathname();

  useEffect(() => {
    gsap.ticker.lagSmoothing(0);
    if (calmo) return;
    const l = new Lenis({ lerp: 0.115, wheelMultiplier: 1, anchors: false });
    lenis = l;
    const passo = (t: number) => l.raf(t * 1000);
    l.on("scroll", ScrollTrigger.update);
    // Prioridade: a posição da rolagem é calculada antes de a cena desenhar.
    gsap.ticker.add(passo, false, true);
    if (document.documentElement.dataset.abertura === "sim") l.stop();
    return () => {
      gsap.ticker.remove(passo);
      l.destroy();
      lenis = null;
    };
  }, [calmo]);

  // Página nova: as alturas mudaram, e as animações de rolagem precisam reler as posições.
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 250);
    return () => clearTimeout(t);
  }, [caminho]);

  return null;
}
