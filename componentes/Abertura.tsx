"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { UI } from "@/conteudo/textos";
import { estado } from "@/palco/coreografia";
import { ouvirPalco, type FasePalco } from "@/palco/Palco";
import { SimboloPlano } from "./Marca";
import { usePreferencias } from "./Preferencias";
import { ENTRADA, travarRolagem } from "./Rolagem";

const CHAVE = "titania-abertura";

/**
 * Roda no <head>, antes da primeira pintura: decide se a abertura acontece.
 * Só na primeira visita da sessão, só no início e nunca com movimento reduzido.
 * Se o restante do JavaScript não chegar em 7 s, a cortina sai sozinha.
 */
export const DECIDIR_ABERTURA = `(function(){var d=document.documentElement;try{var p=location.pathname.replace(/\\/$/,"");if(p.indexOf("/en")===0)d.lang="en";d.dataset.abertura=(p===""||p==="/en")&&!location.hash&&!sessionStorage.getItem("${CHAVE}")&&!matchMedia("(prefers-reduced-motion: reduce)").matches?"sim":"nao"}catch(e){d.dataset.abertura="nao"}setTimeout(function(){if(!window.__titania)d.dataset.abertura="nao"},7000)})()`;

export function Abertura() {
  const { t } = usePreferencias();
  const raiz = useRef<HTMLDivElement>(null);
  const fio = useRef<HTMLElement>(null);
  const [plana, setPlana] = useState(false);
  const pular = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    const el = raiz.current;
    Object.assign(window, { __titania: true });
    if (html.dataset.abertura !== "sim" || !el) return;
    estado.montagem = 0;
    estado.centro = 1;
    travarRolagem(true);
    // O que está coberto não recebe foco: o primeiro Tab cai em "Pular abertura".
    const coberto = document.querySelectorAll<HTMLElement>("#conteudo, .rodape, .cabecalho, .capitulos, .pular");
    coberto.forEach((x) => (x.inert = true));
    const nome = el.querySelector<HTMLElement>(".abertura-nome")!;
    const letras = nome.querySelectorAll("b span");
    const sub = nome.querySelector("em")!;
    gsap.set(letras, { yPercent: 60, opacity: 0 });
    gsap.set(sub, { opacity: 0 });
    let linha: gsap.core.Timeline | null = null;
    let comecou = false;
    let acabou = false;

    const terminar = () => {
      if (acabou) return;
      acabou = true;
      try {
        sessionStorage.setItem(CHAVE, "1");
      } catch {
        // Sem sessionStorage, a abertura pode repetir; nada quebra.
      }
      estado.montagem = 1;
      coberto.forEach((x) => (x.inert = false));
      gsap.to(estado, { centro: 0, duration: 1.3, ease: "power3.inOut" });
      // A página já está pronta por baixo: os textos entram enquanto a câmera se reposiciona.
      gsap.fromTo("[data-entra]", { clipPath: ENTRADA.de, x: -30 }, { clipPath: ENTRADA.para, x: 0, duration: 1.1, stagger: 0.09, delay: 0.15, ease: "expo.out", clearProps: "clipPath,transform" });
      gsap.from(".cabecalho", { yPercent: -110, duration: 0.8, delay: 0.35, ease: "expo.out", clearProps: "transform" });
      html.dataset.abertura = "nao";
      travarRolagem(false);
    };
    pular.current = () => {
      linha?.kill();
      terminar();
    };

    const encenar = (com3d: boolean) => {
      if (comecou || acabou) return;
      comecou = true;
      gsap.to(fio.current, { opacity: 0, duration: 0.3 });
      linha = gsap.timeline({ onComplete: terminar });
      if (com3d) {
        linha.to(estado, { montagem: 1, duration: 2.5, ease: "power1.inOut" }, 0);
        linha.call(() => void estado.brilho++, [], 2.35);
      } else {
        setPlana(true);
        requestAnimationFrame(() => {
          const pecas = el.querySelectorAll(".abertura-2d polygon");
          gsap.fromTo(pecas, { x: (i) => (i % 2 ? 260 : -260), y: (i) => (i % 3 ? -200 : 220), opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: "expo.out" });
        });
      }
      const t0 = com3d ? 2.25 : 0.95;
      linha.to(letras, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.045, ease: "expo.out" }, t0);
      linha.to(sub, { opacity: 1, duration: 0.55, ease: "power1.out" }, t0 + 0.55);
      // O nome segue para o lugar dele no cabeçalho.
      linha.add(() => {
        const destino = document.querySelector<HTMLElement>("[data-marca] .marca-nome")?.getBoundingClientRect();
        const origem = nome.querySelector("b")!.getBoundingClientRect();
        if (!destino || !origem.width) return;
        gsap.to(nome, { x: `+=${destino.left - origem.left}`, y: destino.bottom - origem.bottom, scale: destino.width / origem.width, duration: 0.85, ease: "expo.inOut" });
        gsap.to(sub, { opacity: 0, duration: 0.3 });
      }, t0 + 1.15);
      linha.to({}, { duration: 0.8 }, t0 + 1.2);
    };

    const parar = ouvirPalco((f: FasePalco) => {
      if (fio.current) fio.current.style.transform = `scaleX(${f === "sem3d" ? 1 : f / 3})`;
      if (f === 3) encenar(true);
      else if (f === "sem3d") encenar(false);
    });
    // Conexão lenta: ninguém fica preso esperando o 3D.
    const limite = setTimeout(() => {
      if (!comecou) estado.montagem = 1;
      encenar(false);
    }, 3200);
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && pular.current();
    addEventListener("keydown", tecla);
    return () => {
      parar();
      clearTimeout(limite);
      removeEventListener("keydown", tecla);
      linha?.kill();
      coberto.forEach((x) => (x.inert = false));
    };
  }, []);

  return (
    <>
      <div className="abertura-cortina" aria-hidden="true" />
      <div ref={raiz} className="abertura">
        <div className="abertura-fio" aria-hidden="true">
          <i ref={fio} />
        </div>
        {plana && <SimboloPlano className="abertura-2d" />}
        <p className="abertura-nome" aria-hidden="true">
          <b>
            {[..."TITANIA"].map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </b>
          <em>Studios</em>
        </p>
        <button type="button" className="abertura-pular" onClick={() => pular.current()}>
          {t(UI.pularAbertura)}
        </button>
      </div>
    </>
  );
}
