"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { projetosDaCategoria } from "@/conteudo/projetos";
import { caminhoProjeto } from "@/conteudo/site";
import { CATEGORIA, GALERIA, STATUS } from "@/conteudo/textos";
import { CATEGORIAS, type Categoria, type Projeto } from "@/conteudo/tipos";
import { estado } from "@/palco/coreografia";
import { Imagem } from "./Midia";
import { usePreferencias } from "./Preferencias";
import { Titulo } from "./Titulo";
import { useNavegar } from "./Transicao";

/** Lista de projetos à esquerda; à direita, uma tela 3D segura pelas peças do símbolo. */
export function Galeria() {
  const { t, idioma } = usePreferencias();
  const navegar = useNavegar();
  const [filtro, setFiltro] = useState<Categoria | "todos">("todos");
  const lista = projetosDaCategoria(filtro);
  const [slug, setSlug] = useState(lista[0]!.slug);
  const atual = lista.find((p) => p.slug === slug) ?? lista[0]!;
  const tela = useRef<HTMLDivElement>(null);

  useEffect(() => {
    estado.tela = atual.capa.arquivo;
  }, [atual]);

  // A altura da página muda com o filtro: as animações de rolagem precisam reler as posições.
  useEffect(() => {
    const id = setTimeout(() => ScrollTrigger.refresh(), 50);
    return () => clearTimeout(id);
  }, [filtro]);

  const abrir = (p: Projeto, origem?: Element | null) => {
    const r = origem?.getBoundingClientRect();
    navegar(caminhoProjeto(idioma, p.slug), r && r.width > 0 ? { arquivo: p.capa.arquivo, origem: r } : undefined);
  };

  return (
    <section id="projetos" className="galeria" data-pose="galeria">
      <Titulo as="h2" className="t1">
        {t(GALERIA.titulo)}
      </Titulo>
      <div role="group" aria-label={t(GALERIA.filtros)} className="mt-8 mb-4 flex flex-wrap gap-2.5">
        {(["todos", ...CATEGORIAS] as const).map((c) => (
          <button key={c} type="button" className="escolha" aria-pressed={filtro === c} onClick={() => setFiltro(c)}>
            {t(CATEGORIA[c])}
          </button>
        ))}
      </div>
      <p className="miudo mb-8" aria-live="polite">
        {lista.length === 1 ? t(GALERIA.contagemUm) : t(GALERIA.contagem).replace("{n}", String(lista.length))}
      </p>

      <div className="galeria-corpo">
        <ul>
          {lista.map((p) => (
            <li key={p.slug}>
              <a
                href={caminhoProjeto(idioma, p.slug)}
                className="item"
                data-atual={p.slug === atual.slug}
                onMouseEnter={() => setSlug(p.slug)}
                onFocus={() => setSlug(p.slug)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  setSlug(p.slug);
                  const propria = e.currentTarget.querySelector("figure");
                  abrir(p, propria?.offsetWidth ? propria : tela.current);
                }}
              >
                <figure className="moldura" style={{ aspectRatio: "16 / 10" }}>
                  <Imagem arquivo={p.capa.arquivo} alt={null} tamanhos="(min-width: 900px) 1px, calc(100vw - 2.5rem)" />
                </figure>
                <span className="item-nome">{t(p.nome)}</span>
                <span className="item-linha miudo">
                  <span>{t(p.tipo)}</span>
                  <span className="situacao" data-s={p.status}>
                    {t(STATUS[p.status])}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="galeria-tela">
          <div ref={tela} className="tela" data-tela onClick={() => abrir(atual, tela.current)}>
            <Imagem arquivo={atual.capa.arquivo} alt={null} tamanhos="50vw" />
          </div>
          <p className="mx-[1.6rem] max-w-[34rem]">
            {t(atual.resumo)}
          </p>
        </div>
      </div>
    </section>
  );
}
