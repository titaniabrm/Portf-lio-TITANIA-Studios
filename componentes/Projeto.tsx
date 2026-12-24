"use client";

import { useEffect } from "react";
import { dadosDaMidia } from "@/conteudo/midia";
import { acharProjeto, proximoProjeto } from "@/conteudo/projetos";
import { caminhoInicio, caminhoProjeto } from "@/conteudo/site";
import { CATEGORIA, PAGINA, STATUS, UI } from "@/conteudo/textos";
import type { Demonstracao } from "@/conteudo/tipos";
import { estado } from "@/palco/coreografia";
import { Rodape } from "./Casca";
import { Comparador } from "./Comparador";
import { Ampliavel, GaleriaAmpliavel, Imagem, Video } from "./Midia";
import { Animacoes, Filme } from "./Movimento";
import { Cadeia, Comandos, MesmaTela, Portao } from "./Portao";
import { usePreferencias } from "./Preferencias";
import { Titulo } from "./Titulo";
import { LinkCorte } from "./Transicao";

const DEMOS: Record<Demonstracao, () => React.ReactNode> = {
  portao: () => <Portao />,
  interface: () => <MesmaTela />,
  comandos: () => <Comandos />,
  cadeia: () => <Cadeia />,
  animacoes: () => <Animacoes />,
};

/** Tamanho no mosaico conforme a proporção: retratos ocupam menos colunas, capturas compactas preservam proporção nativa e panorâmicas evitam cortes. */
function porte(arquivo: string, i: number): { t: "largo" | "meio" | "alto"; p: string } {
  const { w, h } = dadosDaMidia(arquivo);
  const r = w / h;
  if (r < 0.85) return { t: "alto", p: `${w} / ${h}` };
  if (w < 900) return { t: "meio", p: `${w} / ${h}` };
  if (i % 5 === 0) return { t: "largo", p: `${w} / ${h}` };
  if (r > 2.15) return { t: "meio", p: "16 / 8.5" };
  return { t: "meio", p: "16 / 10" };
}

/** A capa preenche a tela: numa foto larga, quem manda na largura necessária é a altura da janela. */
function tamanhoDaCapa(arquivo: string): string {
  const { w, h } = dadosDaMidia(arquivo);
  return `max(100vw, ${Math.round((w / h) * 100)}vh)`;
}

export function Projeto({ slug }: { slug: string }) {
  const { t, idioma, nivelAtual } = usePreferencias();
  const p = acharProjeto(slug)!;
  const proximo = proximoProjeto(slug);

  useEffect(() => {
    estado.aparelhos = p.telas ?? null;
    return () => {
      estado.aparelhos = null;
    };
  }, [p]);

  const Demo = p.demonstracao && DEMOS[p.demonstracao];

  return (
    <>
      <main id="conteudo" tabIndex={-1}>
        <header className="capa-projeto" data-pose="projeto">
          <div className="arte">
            <Imagem arquivo={p.capa.arquivo} alt={p.capa.alt} emPe={p.capaEmPe} tamanhos={tamanhoDaCapa(p.capa.arquivo)} prioridade />
          </div>
          <div className="texto">
            <h1 className="t1">{t(p.nome)}</h1>
            <p className="guia mt-4">{t(p.tipo)}</p>
          </div>
        </header>

        <div data-pose="leitura">
          <section className="faixa grid gap-12 py-[clamp(3rem,10vh,7rem)] lg:grid-cols-[1.5fr_1fr] lg:gap-[8vw]">
            <div>
              <p className="guia">{t(p.descricao)}</p>
              {p.link && (
                <a className="botao mt-9" data-ima href={p.link.url} target="_blank" rel="noopener noreferrer">
                  {t(p.link.rotulo)}
                </a>
              )}
            </div>
            <dl className="grid content-start gap-6">
              <div>
                <dt className="miudo">{t(PAGINA.categoria)}</dt>
                <dd>{p.categorias.map((c) => t(CATEGORIA[c])).join(", ")}</dd>
              </div>
              <div>
                <dt className="miudo">{t(PAGINA.situacao)}</dt>
                <dd className="situacao" data-s={p.status}>
                  {t(STATUS[p.status])}
                </dd>
              </div>
              <div>
                <dt className="miudo">{t(PAGINA.tecnologias)}</dt>
                <dd>{p.tecnologias.join(", ")}</dd>
              </div>
              <div>
                <dt className="miudo">{t(PAGINA.participacao)}</dt>
                <dd>{t(p.participacao)}</dd>
              </div>
            </dl>
          </section>

          {p.filme && (
            <section className="py-[clamp(3rem,9vh,6rem)]">
              <Titulo as="h2" className="t2 faixa mb-10">
                {t(PAGINA.videos)}
              </Titulo>
              <Filme filme={p.filme} />
            </section>
          )}

          {Demo && (
            <section className="faixa py-[clamp(3rem,9vh,6rem)]">
              <Titulo as="h2" className="t2 mb-10">
                {t(PAGINA.demonstracao)}
              </Titulo>
              <Demo />
            </section>
          )}

          <section className="faixa grid gap-12 py-[clamp(3rem,10vh,7rem)] md:grid-cols-2 md:gap-[6vw]">
            <div>
              <h2 className="t3 mb-4 text-lilas">{t(PAGINA.problema)}</h2>
              <p className="guia">{t(p.problema)}</p>
            </div>
            <div className="md:mt-[14vh]">
              <h2 className="t3 mb-4 text-ciano">{t(PAGINA.solucao)}</h2>
              <p className="guia">{t(p.solucao)}</p>
            </div>
          </section>

          {p.comparacoes?.map((c) => (
            <section key={c.legenda.pt} className="faixa py-[clamp(2.5rem,8vh,5rem)]">
              <Titulo as="h2" className="t2 mb-10">
                {t(PAGINA.comparacao)}
              </Titulo>
              <Comparador dados={c} proporcao="1277 / 700" />
            </section>
          ))}

          <section className="faixa grid gap-8 py-[clamp(3rem,9vh,6rem)] lg:grid-cols-[0.8fr_1.6fr]">
            <Titulo as="h2" className="t2">
              {t(PAGINA.funcionalidades)}
            </Titulo>
            <ul className="grid gap-5">
              {p.funcionalidades.map((f) => (
                <li key={f.pt} className="guia grid grid-cols-[1.4rem_1fr] gap-3">
                  <i aria-hidden="true" className="mt-[0.42em] block h-3 w-3 bg-violeta [clip-path:polygon(0_0,100%_0,0_100%)]" />
                  {t(f)}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {p.modelo3d && (
          <section className="so-com-3d py-[clamp(2rem,6vh,4rem)]" data-pose="aparelhos">
            <div className="faixa flex flex-wrap items-end justify-between gap-4">
              <Titulo as="h2" className="t2">
                {t(PAGINA.modelo)}
              </Titulo>
              <p className="miudo">{t(PAGINA.modeloDica)}</p>
            </div>
            <div className="palco-aparelhos faixa" data-modelo={`/modelos/${p.modelo3d.arquivo}.glb`} data-arraste role="img" aria-label={t(p.modelo3d.alt)} />
          </section>
        )}

        {p.telas && (
          <section className="py-[clamp(2rem,6vh,4rem)]" data-pose="aparelhos">
            <div className="faixa flex flex-wrap items-end justify-between gap-4">
              <Titulo as="h2" className="t2">
                {t(PAGINA.aparelhos)}
              </Titulo>
              {nivelAtual !== "estatica" && <p className="miudo">{t(PAGINA.aparelhosDica)}</p>}
            </div>
            <div className="palco-aparelhos faixa" data-aparelhos data-arraste role="img" aria-label={`${t(PAGINA.aparelhos)}: ${t(p.nome)}`}>
              <div className="reserva">
                <Imagem arquivo={p.telas.notebook} alt={null} tamanhos="70vw" className="h-auto w-full" />
                <Imagem arquivo={p.telas.celular} alt={null} tamanhos="25vw" className="h-auto w-full" />
              </div>
            </div>
          </section>
        )}

        <div data-pose="leitura">
          {p.videos && (
            <section className="faixa py-[clamp(3rem,9vh,6rem)]">
              <Titulo as="h2" className="t2 mb-10">
                {t(PAGINA.videos)}
              </Titulo>
              <div className="grid items-end gap-8 md:grid-cols-[1fr_0.29fr] md:gap-12">
                {p.videos.map((v) => (
                  <figure key={v.arquivo} className={v.formato === "movel" ? "mx-auto w-full max-w-[17rem]" : ""}>
                    <Video video={v} />
                    <figcaption className="miudo mt-3">{t(v.titulo)}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {p.galeria.length > 0 && (
            <section className="faixa py-[clamp(3rem,9vh,6rem)]">
              <Titulo as="h2" className="t2 mb-10">
                {t(PAGINA.galeria)}
              </Titulo>
              <GaleriaAmpliavel imagens={p.galeria}>
                <div className="mosaico">
                  {p.galeria.map((im, i) => {
                    const d = porte(im.arquivo, i);
                    return (
                      <div key={im.arquivo} data-t={d.t}>
                        <Ampliavel imagem={im} indice={i} proporcao={d.p} tamanhos={d.t === "largo" ? "92vw" : "(min-width: 768px) 46vw, 92vw"} />
                      </div>
                    );
                  })}
                </div>
              </GaleriaAmpliavel>
            </section>
          )}

          {p.creditos && (
            <section className="faixa py-[clamp(2rem,6vh,4rem)]">
              <h2 className="t3 mb-3">{t(PAGINA.creditos)}</h2>
              {p.creditos.map((c) => (
                <p key={c.pt} className="max-w-[60ch] text-cinza">
                  {t(c)}
                </p>
              ))}
            </section>
          )}
        </div>

        <nav className="proximo" data-pose="proximo" aria-label={t(PAGINA.proximo)}>
          <LinkCorte href={caminhoProjeto(idioma, proximo.slug)} className="block lg:max-w-[58%]">
            <span className="guia text-cinza">{t(PAGINA.proximo)}</span>
            <span className="t1 titulo mt-3 block">{t(proximo.nome)}</span>
          </LinkCorte>
          <LinkCorte href={`${caminhoInicio(idioma)}#projetos`} className="elo mt-10 justify-self-start py-1">
            {t(UI.todosProjetos)}
          </LinkCorte>
        </nav>
      </main>
      <Rodape />
    </>
  );
}
