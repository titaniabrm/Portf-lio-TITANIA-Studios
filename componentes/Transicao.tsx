"use client";

import gsap from "gsap";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { urlDaMidia } from "@/conteudo/midia";
import { usePreferencias } from "./Preferencias";
import { travarRolagem } from "./Rolagem";
import { som } from "./som";

interface Expansao {
  arquivo: string;
  origem: DOMRect;
}

type Navegar = (href: string, expansao?: Expansao) => void;
const Contexto = createContext<Navegar>(() => {});
export const useNavegar = () => useContext(Contexto);

/**
 * Passagem entre páginas. Vindo da galeria, a imagem do projeto cresce até virar a capa;
 * nos outros casos, três lâminas cruzam a tela no ângulo da marca.
 */
export function Transicao({ children }: { children: ReactNode }) {
  const router = useRouter();
  const caminho = usePathname();
  const { calmo } = usePreferencias();
  const laminas = useRef<HTMLDivElement>(null);
  const expansao = useRef<HTMLDivElement | null>(null);
  const saindo = useRef<string | null>(null);
  const reserva = useRef<ReturnType<typeof setTimeout> | null>(null);
  const movimento = useRef<gsap.core.Tween | null>(null);

  const abrir = useCallback(() => {
    if (!saindo.current) return;
    saindo.current = null;
    movimento.current?.kill();
    movimento.current = null;
    travarRolagem(false);
    if (reserva.current) clearTimeout(reserva.current);
    const e = expansao.current;
    if (e) {
      expansao.current = null;
      gsap.to(e, { opacity: 0, duration: 0.45, delay: 0.12, ease: "power1.out", onComplete: () => e.remove() });
    }
    const l = laminas.current;
    if (l && l.style.visibility === "visible") {
      gsap.to([...l.children].reverse(), { xPercent: 100, duration: 0.75, stagger: 0.07, ease: "expo.inOut", onComplete: () => gsap.set(l, { visibility: "hidden" }) });
    }
  }, []);

  useEffect(() => {
    if (saindo.current) {
      const t = setTimeout(abrir, 60);
      return () => clearTimeout(t);
    }
  }, [caminho, abrir]);

  // Voltar ou avançar no meio da passagem cancela o destino pendente.
  useEffect(() => {
    addEventListener("popstate", abrir);
    return () => removeEventListener("popstate", abrir);
  }, [abrir]);

  const navegar = useCallback<Navegar>(
    (href, exp) => {
      if (saindo.current) return;
      if (calmo) {
        router.push(href);
        return;
      }
      saindo.current = href;
      travarRolagem(true);
      router.prefetch(href);
      som.encaixe(0.8);
      const ir = () => {
        movimento.current = null;
        router.push(href);
        // Rede de segurança: se a página não trocar, a cortina abre mesmo assim.
        reserva.current = setTimeout(abrir, 4000);
      };
      if (exp && exp.origem.width > 0) {
        const div = document.createElement("div");
        div.className = "expansao";
        const img = new Image();
        img.alt = "";
        img.src = urlDaMidia(exp.arquivo, 1600);
        div.append(img);
        document.body.append(div);
        expansao.current = div;
        const { left, top, width, height } = exp.origem;
        const c = Math.min(width, height) * 0.12;
        movimento.current = gsap.fromTo(
          div,
          { left, top, width, height, clipPath: `polygon(0px 0px, ${width - c}px 0px, ${width}px ${c}px, ${width}px ${height}px, ${c}px ${height}px, 0px ${height - c}px)` },
          { left: 0, top: 0, width: innerWidth, height: innerHeight, clipPath: `polygon(0px 0px, ${innerWidth}px 0px, ${innerWidth}px 0px, ${innerWidth}px ${innerHeight}px, 0px ${innerHeight}px, 0px ${innerHeight}px)`, duration: 0.85, ease: "expo.inOut", onComplete: ir },
        );
        return;
      }
      const l = laminas.current;
      if (!l) return ir();
      gsap.set(l, { visibility: "visible" });
      movimento.current = gsap.fromTo(l.children, { xPercent: -100, skewX: -45 }, { xPercent: 0, skewX: -45, duration: 0.7, stagger: 0.07, ease: "expo.inOut", onComplete: ir });
    },
    [calmo, router, abrir],
  );

  return (
    <Contexto.Provider value={navegar}>
      {children}
      <div ref={laminas} className="laminas" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </Contexto.Provider>
  );
}

/** Link interno com a passagem da marca. Ctrl, Shift e botão do meio seguem o padrão do navegador. */
export function LinkCorte({ href, onClick, ...resto }: ComponentProps<typeof Link> & { href: string }) {
  const navegar = useNavegar();
  return (
    <Link
      href={href}
      {...resto}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        navegar(href);
      }}
    />
  );
}
