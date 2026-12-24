"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { CAPA, FIM, SOBRE } from "@/conteudo/textos";
import { estado } from "@/palco/coreografia";
import { Capitulos, Rodape } from "./Casca";
import { Especialidades } from "./Especialidades";
import { Galeria } from "./Galeria";
import { Imagem } from "./Midia";
import { Movimento } from "./Movimento";
import { usePreferencias } from "./Preferencias";
import { Titulo } from "./Titulo";
import { irPara } from "./Rolagem";

function rolar(e: MouseEvent, alvo: string): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  irPara(alvo);
}

/** Imagem do símbolo 3D para quem está na versão sem WebGL. Só é baixada quando aparece. */
function SimboloParado({ prioridade = false }: { prioridade?: boolean }) {
  const { nivelAtual } = usePreferencias();
  if (nivelAtual !== "estatica") return null;
  return <img src="/marca/simbolo-parado.webp" alt="" width={1200} height={1200} className="simbolo-parado" loading={prioridade ? "eager" : "lazy"} decoding="async" />;
}

function Capa() {
  const { t, nivelAtual } = usePreferencias();
  return (
    <section id="inicio" className="capa" data-pose="capa">
      <SimboloParado prioridade />
      <h1 className="t1 relative" data-entra>
        {t(CAPA.titulo)}
      </h1>
      <div className="capa-pe">
        <p className="guia" data-entra>
          {t(CAPA.texto)}
        </p>
        <div className="flex flex-wrap items-center gap-4" data-entra>
          <a
            href="#projetos"
            className="botao"
            data-ima
            onClick={(e) => rolar(e, "#projetos")}
          >
            {t(CAPA.explorar)}
          </a>
          <a
            href="#especialidades"
            className="botao botao-leve"
            data-ima
            onClick={(e) => rolar(e, "#especialidades")}
          >
            {t(CAPA.conhecer)}
          </a>
        </div>
        {nivelAtual !== "estatica" && (
          <p className="role" aria-hidden="true">
            <i />
            {t(CAPA.role)}
          </p>
        )}
      </div>
    </section>
  );
}

function Processo() {
  const { t, calmo } = usePreferencias();
  const secao = useRef<HTMLDivElement>(null);
  const trilho = useRef<HTMLOListElement>(null);

  // No computador, a rolagem vertical move as quatro etapas para o lado.
  useEffect(() => {
    if (calmo || !secao.current || !trilho.current) return;
    const mm = gsap.matchMedia();
    const el = trilho.current;
    mm.add("(min-width: 900px)", () => {
      gsap.to(el, {
        x: () => -(el.scrollWidth - innerWidth),
        ease: "none",
        scrollTrigger: { trigger: secao.current, start: "top top", end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true },
      });
    });
    return () => mm.revert();
  }, [calmo]);

  return (
    <div ref={secao} className="processo" data-pose="processo">
      <div className="processo-janela">
        <Titulo as="h2" className="t2 faixa">
          {t(SOBRE.processoTitulo)}
        </Titulo>
        <ol ref={trilho} className="processo-trilho">
          {SOBRE.processo.map((p, i) => (
            <li key={p.imagem}>
              <figure className="moldura">
                <Imagem arquivo={p.imagem} alt={p.alt} tamanhos="(min-width: 900px) 46rem, 100vw" />
              </figure>
              <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-5">
                <span className="t3 titulo text-lilas" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="t3">{t(p.titulo)}</h3>
                  <p className="mt-2 max-w-[36rem] text-cinza">{t(p.texto)}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Ferramentas() {
  const { t } = usePreferencias();
  const [i, setI] = useState(0);
  return (
    <div className="faixa grid min-h-[100svh] content-center gap-10 py-28" data-pose="ferramentas">
      <Titulo as="h2" className="t2">
        {t(SOBRE.ferramentasTitulo)}
      </Titulo>
      <div className="max-w-[62rem]">
        <ul className="ferramentas-lista">
          {SOBRE.ferramentas.map((f, k) => (
            <li key={f.nome}>
              <button type="button" data-texto={f.nome} aria-pressed={k === i} onClick={() => setI(k)} onMouseEnter={() => setI(k)}>
                {f.nome}
              </button>
            </li>
          ))}
        </ul>
        <p className="guia mt-8 min-h-[3em] max-w-[40rem]" aria-live="polite">
          {t(SOBRE.ferramentas[i]!.onde)}
        </p>
        <p className="miudo">{t(SOBRE.ferramentasDica)}</p>
      </div>
    </div>
  );
}

function Sobre() {
  const { t } = usePreferencias();
  return (
    <section id="sobre">
      <div className="faixa grid min-h-[112svh] content-center py-28" data-pose="sobre">
        <div className="grid gap-8 lg:ml-[44%]">
          <Titulo as="h2" className="t2">
            {t(SOBRE.titulo)}
          </Titulo>
          {SOBRE.paragrafos.map((p) => (
            <p key={p.pt} className="guia max-w-[36rem]">
              {t(p)}
            </p>
          ))}
        </div>
      </div>
      <Processo />
      <Ferramentas />
    </section>
  );
}

function Fim() {
  const { t, calmo, nivelAtual } = usePreferencias();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const g = ScrollTrigger.create({ trigger: ref.current, start: "top 25%", onEnter: () => void estado.brilho++ });
    return () => g.kill();
  }, []);
  return (
    <section ref={ref} id="fim" className="fim" data-pose="fim" data-arraste>
      <SimboloParado />
      <Titulo as="h2" className="t2 relative">
        {t(FIM.titulo)}
      </Titulo>
      <p className="guia mt-4 text-cinza">{t(calmo || nivelAtual === "estatica" ? FIM.parado : FIM.texto)}</p>
    </section>
  );
}

export function Inicio() {
  return (
    <>
      <main id="conteudo" tabIndex={-1}>
        <Capa />
        {/* Cada fronteira é ativada em separado: a página responde ao toque enquanto o resto termina. */}
        <Suspense>
          <Sobre />
        </Suspense>
        <Suspense>
          <Especialidades />
        </Suspense>
        <Suspense>
          <Movimento />
        </Suspense>
        <Suspense>
          <Galeria />
        </Suspense>
        <Suspense>
          <Fim />
        </Suspense>
      </main>
      <Rodape />
      <Capitulos />
    </>
  );
}
